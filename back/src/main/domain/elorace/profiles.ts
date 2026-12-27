import { PAGE, type RiotClient, RiotError } from '@zychid/riot/client'
import { readMatch } from '@zychid/riot/match'
import type { Region } from '@zychid/riot/regions'
import { seasonStart } from '@zychid/riot/seasons'
import { readTftGame } from '@zychid/riot/tft'
import type { LeagueEntry } from '@zychid/riot/types'

import type {
  Game,
  Ladder,
  Prisma,
  RiotAccount,
} from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { rankIn, withFreshPuuid } from '../riot/accounts'
import { nextReadAt } from '../riot/cooldown'
import type { Rank } from './ranking'
import { type RiotClients, SOURCES, TFT_QUEUE } from './sources'
import { saveRank } from './sync'

/** Une file classée cette saison ; sans bilan si le compte n'y a pas joué. */
export interface League extends Rank {
  wins: number
  losses: number
}
/** `main` : la SoloQ, ou la file classée de TFT. */
export interface Leagues {
  main: League
  flex?: League
}

const MINUTE = 60_000
/** Une visite relit le compte quand ses stats ont plus de dix minutes. */
const STALE_MS = 10 * MINUTE
/** Riot range une partie longtemps après son début. */
const LONG_GAME_MS = 3 * 60 * MINUTE
const DAY_MS = 24 * 60 * MINUTE
/** Un set de TFT dure environ quatre mois. */
const TFT_SET_MS = 130 * DAY_MS
/** Laisse de la place, sous la limite de la clé, aux défis et aux liaisons de compte. */
const PACE_MS = 1500

/** Joueurs de `npm run demo`, inconnus de Riot. */
const isDemo = ({ puuid }: RiotAccount) => puuid.startsWith('demo-')

interface Ladders {
  leagues: Leagues
  ranks: { game: Ladder; rank: Rank }[]
}

/** Ce qui change d'un jeu à l'autre pour lire un profil. */
interface Reader {
  /** Avant cette date, rien n'est lu. */
  from: () => Date
  readLeagues: (
    riot: RiotClient,
    region: Region,
    puuid: string,
  ) => Promise<Ladders>
  listIds: (
    riot: RiotClient,
    region: Region,
    puuid: string,
    since: Date,
    start: number,
  ) => Promise<string[]>
  known: (
    prisma: PrismaClient,
    accountId: string,
    ids: string[],
  ) => Promise<{ matchId: string }[]>
  save: (
    prisma: PrismaClient,
    riot: RiotClient,
    target: {
      accountId: string
      region: Region
      puuid: string
      matchId: string
    },
    turn: () => Promise<void>,
  ) => Promise<void>
}

const leagueIn = (leagues: LeagueEntry[], queueType: string): League => {
  const found = leagues.find((league) => league.queueType === queueType)
  return {
    ...rankIn(leagues, queueType),
    wins: found?.wins ?? 0,
    losses: found?.losses ?? 0,
  }
}

const rankOnly = ({ tier, division, leaguePoints }: Rank): Rank => ({
  tier,
  division,
  leaguePoints,
})

const lol: Reader = {
  from: seasonStart,
  readLeagues: async (riot, region, puuid) => {
    const leagues = await riot.leagues(region, puuid)
    const main = leagueIn(leagues, 'RANKED_SOLO_5x5')
    const flex = leagueIn(leagues, 'RANKED_FLEX_SR')
    return {
      leagues: { main, flex },
      ranks: [
        { game: 'lol', rank: rankOnly(main) },
        { game: 'flex', rank: rankOnly(flex) },
      ],
    }
  },
  listIds: (riot, region, puuid, since, start) =>
    riot.allMatchIds(region, puuid, since, start),
  known: (prisma, accountId, ids) =>
    prisma.lolSeat.findMany({
      where: { accountId, matchId: { in: ids } },
      select: { matchId: true },
    }),
  save: async (prisma, riot, { accountId, region, puuid, matchId }, turn) => {
    // Un ami l'a peut-être déjà fait lire. Après un changement de clé, le joueur n'y est plus reconnu.
    const shared = await prisma.lolMatch.findUnique({ where: { id: matchId } })
    const known = (shared?.players as unknown as { puuid: string }[]) ?? []
    const link = (seat: number) =>
      prisma.lolSeat.createMany({
        data: { accountId, matchId, seat },
        skipDuplicates: true,
      })
    const seat = known.findIndex((one) => one.puuid === puuid)
    if (seat >= 0) {
      await link(seat)
      return
    }
    await turn()
    const { players, ...match } = readMatch(await riot.match(region, matchId))
    const data = {
      ...match,
      players: players as unknown as Prisma.InputJsonValue,
    }
    // Ensemble : une partie sans joueur connu serait effacée.
    await prisma.$transaction([
      prisma.lolMatch.upsert({
        where: { id: matchId },
        create: { id: matchId, ...data },
        update: data,
      }),
      link(players.findIndex((one) => one.puuid === puuid)),
    ])
  },
}

/** Parties TFT d'une autre file, pour ne pas les redemander à chaque lecture. */
// ponytail: en mémoire, relues une fois après un redémarrage.
const otherQueues = new Set<string>()
const MAX_KEPT = 20_000

const tft: Reader = {
  from: () => new Date(Date.now() - TFT_SET_MS),
  readLeagues: async (riot, region, puuid) => {
    const main = leagueIn(await riot.tftLeagues(region, puuid), 'RANKED_TFT')
    return {
      leagues: { main },
      ranks: [{ game: 'tft', rank: rankOnly(main) }],
    }
  },
  listIds: (riot, region, puuid, since, start) =>
    riot.tftMatchIds(region, puuid, since, start),
  known: async (prisma, accountId, ids) => [
    ...(await prisma.tftGame.findMany({
      where: { accountId, matchId: { in: ids } },
      select: { matchId: true },
    })),
    ...ids
      .filter((matchId) => otherQueues.has(matchId))
      .map((matchId) => ({ matchId })),
  ],
  save: async (prisma, riot, { accountId, region, puuid, matchId }, turn) => {
    await turn()
    const match = await riot.tftMatch(region, matchId)
    if (match.info.queue_id !== TFT_QUEUE) {
      if (otherQueues.size >= MAX_KEPT) {
        otherQueues.clear()
      }
      otherQueues.add(matchId)
      return
    }
    const { traits, units, ...game } = readTftGame(match, puuid)
    await prisma.tftGame.createMany({
      data: {
        accountId,
        matchId,
        ...game,
        traits: traits as unknown as Prisma.InputJsonValue,
        units: units as unknown as Prisma.InputJsonValue,
      },
      skipDuplicates: true,
    })
  },
}

const READERS: Record<Game, Reader> = { lol, tft }
const GAMES = Object.keys(READERS) as Game[]

const isSame = (a: Rank, b: Rank) =>
  a.tier === b.tier &&
  a.division === b.division &&
  a.leaguePoints === b.leaguePoints

/** Garde les rangs lus ; un rang qui n'a pas bougé n'est noté qu'une fois par jour. */
async function saveRanks(
  prisma: PrismaClient,
  accountId: string,
  ranks: Ladders['ranks'],
  hasNewGames: boolean,
) {
  for (const { game, rank } of ranks) {
    const last = await prisma.rankReading.findFirst({
      where: { accountId, game },
      orderBy: { at: 'desc' },
    })
    const isOld = !last || last.at.getTime() < Date.now() - DAY_MS
    if (hasNewGames || isOld || !isSame(last, rank)) {
      await saveRank(prisma, accountId, game, rank)
    }
  }
}

/** Les parties que la base n'a pas encore, la plus récente d'abord. */
async function findMissing(
  prisma: PrismaClient,
  reader: Reader,
  accountId: string,
  list: (start: number) => Promise<string[]>,
) {
  const missing: string[] = []
  for (let start = 0; ; start += PAGE) {
    const ids = await list(start)
    const known = await reader.known(prisma, accountId, ids)
    const found = new Set(known.map(({ matchId }) => matchId))
    missing.push(...ids.filter((id) => !found.has(id)))
    if (ids.length < PAGE) {
      return missing
    }
  }
}

export function createProfiles(
  prisma: PrismaClient,
  clients: RiotClients | undefined,
  onError: (error: unknown) => void,
  pace = PACE_MS,
) {
  let last = Promise.resolve()
  /** Une partie à la fois, chacun son tour, tous comptes confondus. */
  const turn = () => {
    const mine = last
    last = mine.then(() => new Promise((done) => setTimeout(done, pace)))
    return mine
  }

  const readGames = async (
    riot: RiotClient,
    game: Game,
    account: RiotAccount,
    readAt: Date | null,
    puuid: string,
  ) => {
    const reader = READERS[game]
    const region = account.region as Region
    const where = { accountId_game: { accountId: account.id, game } }
    const since = new Date(
      Math.max(
        reader.from().getTime(),
        (readAt?.getTime() ?? 0) - LONG_GAME_MS,
      ),
    )
    const missing = await findMissing(prisma, reader, account.id, (start) =>
      reader.listIds(riot, region, puuid, since, start),
    )
    // Tout de suite : ce rang va avec la dernière partie de la liste.
    const { leagues, ranks } = await reader.readLeagues(riot, region, puuid)
    await saveRanks(prisma, account.id, ranks, missing.length > 0)
    await prisma.profile.update({
      where,
      data: {
        leagues: leagues as unknown as Prisma.InputJsonValue,
        done: 0,
        total: missing.length,
      },
    })
    for (const matchId of missing) {
      const target = { accountId: account.id, region, puuid, matchId }
      await reader.save(prisma, riot, target, turn).catch((error) => {
        // Une partie que Riot a perdue ne bloque pas les autres.
        if (!(error instanceof RiotError && error.status === 404)) {
          throw error
        }
      })
      await prisma.profile.update({ where, data: { done: { increment: 1 } } })
    }
  }

  const work = async (riot: RiotClient, game: Game, account: RiotAccount) => {
    const accountId = account.id
    const where = { accountId_game: { accountId, game } }
    const startedAt = new Date()
    const { readAt } = await prisma.profile.upsert({
      where,
      create: { accountId, game, triedAt: startedAt },
      update: { triedAt: startedAt, done: 0, total: 0 },
    })
    try {
      await withFreshPuuid(
        prisma,
        riot,
        account,
        (puuid) => readGames(riot, game, account, readAt, puuid),
        SOURCES[game].field,
      )
      await prisma.profile.update({
        where,
        data: { readAt: startedAt, readFailed: false },
      })
    } catch (error) {
      onError(error)
      // Le compte a pu être retiré entre-temps.
      await prisma.profile.updateMany({
        where: { accountId, game },
        data: { readFailed: true },
      })
    }
  }

  const running = new Map<string, Promise<void>>()
  const keyOf = (game: Game, accountId: string) => `${game}:${accountId}`

  /** Lance la lecture, ou rejoint celle en cours. */
  const read = (game: Game, account: RiotAccount) => {
    if (!clients || isDemo(account)) {
      return Promise.resolve()
    }
    const key = keyOf(game, account.id)
    const current =
      running.get(key) ??
      work(clients[game], game, account)
        .catch(onError)
        .finally(() => running.delete(key))
    running.set(key, current)
    return current
  }

  return {
    isReading: (game: Game, accountId: string) =>
      running.has(keyOf(game, accountId)),
    read,
    /** À l'ouverture de la page : relit sans faire attendre, si les stats datent. */
    visit: (
      game: Game,
      account: RiotAccount,
      profile: { triedAt: Date | null } | null,
    ) => {
      if (Date.now() - (profile?.triedAt?.getTime() ?? 0) >= STALE_MS) {
        read(game, account)
      }
    },
    /** À la demande d'un joueur, sauf si une lecture est trop récente. */
    refresh: async (game: Game, account: RiotAccount) => {
      const profile = await prisma.profile.findUnique({
        where: { accountId_game: { accountId: account.id, game } },
      })
      if (!nextReadAt(profile?.triedAt ?? null)) {
        read(game, account)
      }
    },
    /**
     * Tous les comptes liés, même si personne n'a ouvert leur profil : Riot ne
     * donne pas les anciens rangs, un relevé manqué est perdu pour la courbe.
     */
    readAll: async () => {
      const accounts = await prisma.riotAccount.findMany({
        include: { profiles: true },
      })
      const waiting = accounts
        .flatMap(({ profiles, ...account }) =>
          GAMES.map((game) => ({
            game,
            account,
            triedAt:
              profiles.find((one) => one.game === game)?.triedAt?.getTime() ??
              0,
          })),
        )
        .sort((a, b) => a.triedAt - b.triedAt)
      for (const { game, account } of waiting) {
        await read(game, account)
      }
      // Les parties de comptes retirés depuis.
      await prisma.lolMatch.deleteMany({ where: { seats: { none: {} } } })
    },
  }
}

export type Profiles = ReturnType<typeof createProfiles>
