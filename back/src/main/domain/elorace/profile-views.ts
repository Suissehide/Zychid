import type { LolPlayer } from '@zychid/riot/match'
import { seasonStart } from '@zychid/riot/seasons'
import type { TftTrait, TftUnit } from '@zychid/riot/tft'

import type { Game, Ladder, RiotAccount } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'
import { nextReadAt } from '../riot/cooldown'
import type { Leagues, Profiles } from './profiles'
import { gains, highest, pointsOf, type Rank, type Reading } from './ranking'

const none: Rank = { tier: null, division: null, leaguePoints: null }

const QUEUES = {
  420: 'solo',
  440: 'flex',
  400: 'normal',
  430: 'normal',
  480: 'normal',
  490: 'normal',
  450: 'aram',
} as const satisfies Record<number, string>
/** Les autres modes n'ont ni dix joueurs, ni postes : ils sont lus mais pas montrés. */
const SHOWN = Object.keys(QUEUES).map(Number)
const queueOf = (id: number) => QUEUES[id as keyof typeof QUEUES] ?? 'normal'

const MATES = 5
const TOGETHER_FROM = 2

/** Le joueur et ses comptes, le mieux classé d'abord. Un compte caché ne se voit que par son joueur. */
export async function toPlayerPage(
  prisma: PrismaClient,
  id: string,
  viewerId: string | undefined,
) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, displayName: true, avatarUrl: true, accounts: true },
  })
  if (!user) {
    throw new Refusal(404, 'introuvable')
  }
  const { accounts: all, ...player } = user
  const isMe = id === viewerId
  const shown = all.filter(({ isHidden }) => isMe || !isHidden)
  const accounts = await Promise.all(
    shown.map(async (account) => {
      const tft = await prisma.rankReading.findFirst({
        where: { accountId: account.id, game: 'tft' },
        orderBy: { at: 'desc' },
      })
      const rankOf = ({ tier, division, leaguePoints }: Rank): Rank => ({
        tier,
        division,
        leaguePoints,
      })
      return {
        id: account.id,
        gameName: account.gameName,
        tagLine: account.tagLine,
        region: account.region,
        isHidden: account.isHidden,
        ranks: { lol: rankOf(account), tft: rankOf(tft ?? none) },
      }
    }),
  )
  const score = (rank: Rank) => pointsOf(rank) ?? -1
  return {
    player,
    isMe,
    hidden: all.length - shown.length,
    accounts: accounts.sort(
      (a, b) =>
        score(b.ranks.lol) - score(a.ranks.lol) ||
        score(b.ranks.tft) - score(a.ranks.tft) ||
        a.gameName.localeCompare(b.gameName),
    ),
  }
}

/** Un compte que ce visiteur a le droit de voir. */
export async function findShown(
  prisma: PrismaClient,
  id: string,
  viewerId: string | undefined,
) {
  const account = await prisma.riotAccount.findUnique({ where: { id } })
  if (!account) {
    throw new Refusal(404, 'introuvable')
  }
  if (account.isHidden && account.userId !== viewerId) {
    throw new Refusal(403, 'prive')
  }
  return account
}

const readingsOf = async (
  prisma: PrismaClient,
  accountId: string,
  game: Ladder,
  since: Date,
): Promise<Reading[]> =>
  (
    await prisma.rankReading.findMany({
      where: { accountId, game, at: { gte: since } },
      orderBy: { at: 'asc' },
    })
  ).map(({ at, tier, division, leaguePoints }) => ({
    at: at.getTime(),
    tier,
    division,
    leaguePoints,
  }))

/** Où en est la lecture, et le rang de chaque file. */
async function stateOf(
  prisma: PrismaClient,
  profiles: Profiles,
  game: Game,
  account: RiotAccount,
) {
  const profile = await prisma.profile.findUnique({
    where: { accountId_game: { accountId: account.id, game } },
  })
  profiles.visit(game, account, profile)
  const isReading = profiles.isReading(game, account.id)
  return {
    readAt: profile?.readAt?.toISOString() ?? null,
    nextReadAt: nextReadAt(profile?.triedAt ?? null),
    readFailed: Boolean(profile?.readFailed) && !isReading,
    reading: isReading
      ? { done: profile?.done ?? 0, total: profile?.total ?? 0 }
      : null,
    leagues: (profile?.leagues ?? null) as unknown as Leagues | null,
  }
}

const curveOf = (readings: Reading[]) => {
  const placed = readings.filter(({ tier }) => tier)
  return { best: highest(placed) ?? null, curve: placed }
}

/** Les coéquipiers les plus fréquents, avec leur dernier pseudo. */
function matesOf(games: { seat: number; players: LolPlayer[] }[]) {
  const found = new Map<
    string,
    { id: string; name: string; games: number; wins: number }
  >()
  for (const { seat, players } of games) {
    const me = players[seat]
    for (const one of players) {
      if (me && one !== me && one.teamId === me.teamId && one.name) {
        const mate = found.get(one.puuid) ?? {
          id: one.puuid,
          name: one.name,
          games: 0,
          wins: 0,
        }
        mate.games += 1
        mate.wins += one.win ? 1 : 0
        found.set(one.puuid, mate)
      }
    }
  }
  return [...found.values()]
    .filter(({ games: together }) => together >= TOGETHER_FROM)
    .sort((a, b) => b.games - a.games || b.wins - a.wins)
    .slice(0, MATES)
    .map(({ id: _, ...mate }, index) => ({ ...mate, key: index }))
}

/** La saison de LoL d'un compte : une ligne par partie, la plus récente d'abord. */
// ponytail: relit toute la saison à chaque visite, à garder en base si la page ralentit.
export async function toLolProfile(
  prisma: PrismaClient,
  profiles: Profiles,
  account: RiotAccount,
) {
  const accountId = account.id
  const since = seasonStart()
  const state = await stateOf(prisma, profiles, 'lol', account)
  const [solo, flex, seats] = await Promise.all([
    readingsOf(prisma, accountId, 'lol', since),
    readingsOf(prisma, accountId, 'flex', since),
    prisma.lolSeat.findMany({
      where: {
        accountId,
        match: { startedAt: { gte: since }, queue: { in: SHOWN } },
      },
      include: { match: true },
      orderBy: { match: { endedAt: 'desc' } },
    }),
  ])
  const games = seats.flatMap(({ seat, match }) => {
    const { id: matchId, queue, players: raw, ...rest } = match
    const players = raw as unknown as LolPlayer[]
    const me = players[seat]
    if (!me) {
      return []
    }
    const foe = players.find(
      ({ teamId, role }) => me.role && role === me.role && teamId !== me.teamId,
    )
    const teamKills = players
      .filter(({ teamId }) => teamId === me.teamId)
      .reduce((sum, { kills }) => sum + kills, 0)
    const { puuid: _, name: __, gold: ___, ...mine } = me
    return [
      {
        ...rest,
        ...mine,
        matchId,
        seat,
        players,
        queue: queueOf(queue),
        startedAt: rest.startedAt.getTime(),
        endedAt: rest.endedAt.getTime(),
        share: teamKills ? (me.kills + me.assists) / teamKills : 0,
        foe: foe?.championId ?? null,
      },
    ]
  })
  const lpIn = (queue: 'solo' | 'flex', readings: Reading[]) =>
    gains(readings, games.filter((one) => one.queue === queue).reverse())
  const lp = new Map([...lpIn('solo', solo), ...lpIn('flex', flex)])
  return {
    ...state,
    ...curveOf(solo),
    mates: matesOf(games.filter(({ remake }) => !remake)),
    games: games.map(({ players: _, ...game }) => ({
      ...game,
      lp: lp.get(game.matchId) ?? null,
    })),
  }
}

/** Les dix joueurs de quelques parties d'un compte. */
export async function toLolMatches(
  prisma: PrismaClient,
  accountId: string,
  ids: string[],
) {
  const seats = await prisma.lolSeat.findMany({
    where: { accountId, matchId: { in: ids } },
    include: { match: true },
  })
  return seats.map(({ matchId, match }) => ({
    matchId,
    players: (match.players as unknown as LolPlayer[]).map(
      ({ puuid: _, ...player }) => player,
    ),
  }))
}

/** Le set de TFT en cours d'un compte, la partie la plus récente d'abord. */
export async function toTftProfile(
  prisma: PrismaClient,
  profiles: Profiles,
  account: RiotAccount,
) {
  const accountId = account.id
  const state = await stateOf(prisma, profiles, 'tft', account)
  const last = await prisma.tftGame.findFirst({
    where: { accountId },
    orderBy: { endedAt: 'desc' },
  })
  const rows = last
    ? await prisma.tftGame.findMany({
        where: { accountId, set: last.set },
        orderBy: { endedAt: 'asc' },
      })
    : []
  const games = rows.map((game) => ({
    ...game,
    win: game.placement <= 4,
    traits: game.traits as unknown as TftTrait[],
    units: game.units as unknown as TftUnit[],
    startedAt: game.startedAt.getTime(),
    endedAt: game.endedAt.getTime(),
  }))
  // Les rangs du set d'avant sont tombés : ils ne se comparent plus.
  const from = rows[0]?.startedAt ?? new Date(0)
  const readings = await readingsOf(prisma, accountId, 'tft', from)
  const lp = gains(readings, games)
  return {
    ...state,
    ...curveOf(readings),
    games: games
      .filter(({ remake }) => !remake)
      .map(({ accountId: _, remake: __, ...game }) => ({
        ...game,
        lp: lp.get(game.matchId) ?? null,
      }))
      .reverse(),
  }
}
