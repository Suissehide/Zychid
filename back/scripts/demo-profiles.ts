import type { LolPlayer, Role } from '@zychid/riot/match'
import { ROLES } from '@zychid/riot/match'

import type { Game, Prisma } from '../src/generated/client'
import type { League, Leagues } from '../src/main/domain/elorace/profiles'
import type { Rank } from '../src/main/domain/elorace/ranking'
import type { PrismaClient } from '../src/main/infra/orm/prisma'
import { createDraw, HOUR, MINUTE, rankOf } from './demo-tools'

const SOLO = 420
const FLEX = 440
const NORMAL = 400

/** Champions par poste, et des objets qui leur vont. */
const PICKS: Record<Role, { champions: string; items: number[] }> = {
  TOP: {
    champions:
      'Garen Darius Teemo Malphite Aatrox Camille Yone Sion Ornn Renekton',
    items: [3047, 3071, 3053, 6333, 3026, 3078],
  },
  JUNGLE: {
    champions: 'LeeSin Vi Viego Graves Amumu JarvanIV Sejuani Warwick',
    items: [3111, 3071, 6333, 3053, 3026, 3078],
  },
  MIDDLE: {
    champions: 'Ahri Yasuo Lux Zed Syndra Katarina Annie Orianna Viktor',
    items: [3020, 6655, 4645, 3157, 3089, 3135],
  },
  BOTTOM: {
    champions: 'Jinx Ashe Kaisa Ezreal Caitlyn Lucian Jhin Tristana',
    items: [3006, 3031, 3094, 3046, 3036, 3072],
  },
  UTILITY: {
    champions: 'Thresh Leona Soraka Braum Nautilus Zyra Morgana Sona Nami',
    items: [3158, 3190, 3107, 3222, 3109, 3504],
  },
}
/** Croisés au hasard des parties. */
const STRANGERS = [
  'Tilt_Zéro',
  'Pixelle',
  'BananeBleue',
  'Oskour',
  'Mid ou feed',
  'Farfadet',
  'Ragekit',
  'Pas_moi',
  'Zzz',
  'Nono',
  'Vortexia',
  'Grumoune',
  'Lanterne',
  'Sbire canon',
]
/** Souvent dans son équipe. */
const FRIENDS = ['Nyxelle', 'Torvak', 'Soraline']

type Row = Omit<LolPlayer, 'puuid' | 'name' | 'role' | 'items' | 'damage'> & {
  duration: number
}

/** Les parties et l'état du profil de chaque compte de démonstration, d'après leurs défis. */
export async function addProfiles(
  prisma: PrismaClient,
  accounts: Map<string, string>,
  id: (key: string) => number,
) {
  const roleOf = new Map(
    ROLES.flatMap((role) =>
      PICKS[role].champions.split(' ').map((key) => [id(key), role] as const),
    ),
  )
  const matches = new Map<string, Prisma.LolMatchCreateManyInput>()
  const seats: Prisma.LolSeatCreateManyInput[] = []

  const playerOf = (
    { duration, ...row }: Row,
    who: { puuid: string; name: string; role: Role },
    draw: () => number,
  ): LolPlayer => {
    const full = Math.min(6, Math.floor(duration / 60 / 5.5))
    return {
      ...row,
      ...who,
      damage: Math.round((row.kills * 1100 + row.cs * 45) * (0.8 + draw())),
      items: PICKS[who.role].items.map((item, slot) =>
        slot < full ? item : 0,
      ),
    }
  }

  /** Des chiffres plausibles pour un inconnu. */
  const strangerOf = (
    side: { teamId: number; win: boolean; duration: number },
    who: { puuid: string; name: string; role: Role },
    draw: () => number,
  ) => {
    const keys = PICKS[who.role].champions.split(' ')
    const minutes = side.duration / 60
    const isSupport = who.role === 'UTILITY'
    return playerOf(
      {
        ...side,
        championId: id(keys[Math.floor(draw() * keys.length)] ?? 'Ahri'),
        kills: Math.floor(draw() * (side.win ? 9 : 6)),
        deaths: 1 + Math.floor(draw() * (side.win ? 6 : 9)),
        assists: Math.floor(draw() * (isSupport ? 18 : 10)),
        cs: Math.floor(minutes * ((isSupport ? 1 : 5.5) + draw() * 2)),
        vision: Math.floor(minutes * (isSupport ? 1.8 : 0.7)),
        gold: Math.floor(minutes * (300 + draw() * 120)),
      },
      who,
      draw,
    )
  }

  /** Dix joueurs, deux par poste ; celui de la fiche prendra sa place ensuite. */
  const lobby = (
    teamId: number,
    win: boolean,
    duration: number,
    seed: number,
  ) => {
    const draw = createDraw(seed)
    const first = Math.floor(draw() * STRANGERS.length)
    const names = ROLES.concat(ROLES).map(
      (_, index) => STRANGERS[(first + index) % STRANGERS.length] ?? '',
    )
    if (draw() < 0.3) {
      names[4] = FRIENDS[Math.floor(draw() * FRIENDS.length)] ?? ''
    }
    return names.map((name, index) => {
      const isMine = index < ROLES.length
      return strangerOf(
        {
          teamId: isMine ? teamId : 300 - teamId,
          win: isMine === win,
          duration,
        },
        {
          puuid: FRIENDS.includes(name)
            ? `demo-ami-${name}`
            : `demo-croise-${seed}-${index}`,
          name,
          role: ROLES[index % ROLES.length] ?? 'TOP',
        },
        draw,
      )
    })
  }

  let seed = 1
  const add = (
    accountId: string,
    name: string,
    queue: number,
    matchId: string,
    game: Omit<Row, 'gold'> & {
      remake: boolean
      startedAt: Date
      endedAt: Date
    },
  ) => {
    seed += 7919
    const draw = createDraw(seed)
    const { remake, startedAt, endedAt, ...row } = game
    const match = matches.get(matchId) ?? {
      id: matchId,
      queue,
      remake,
      duration: row.duration,
      startedAt,
      endedAt,
      players: lobby(
        row.teamId,
        row.win,
        row.duration,
        seed,
      ) as unknown as Prisma.InputJsonValue,
    }
    matches.set(matchId, match)
    const players = match.players as unknown as LolPlayer[]
    const role = roleOf.get(row.championId) ?? 'MIDDLE'
    const seat = players.findIndex(
      (one) => one.teamId === row.teamId && one.role === role,
    )
    players[seat] = playerOf(
      { ...row, gold: Math.floor((row.duration / 60) * 380) },
      { puuid: `demo-${accountId}`, name, role },
      draw,
    )
    // Pas plus d'assists que les autres n'ont fait de kills.
    const mates = players.filter(
      (one, index) => one.teamId === row.teamId && index !== seat,
    )
    const kills = mates.reduce((sum, one) => sum + one.kills, 0)
    const [mate] = mates
    if (mate) {
      mate.kills += Math.max(0, row.assists + 2 - kills)
    }
    seats.push({ accountId, matchId, seat })
  }

  for (const [name, accountId] of accounts) {
    const games = await prisma.rankedGame.findMany({
      where: { accountId },
      orderBy: { endedAt: 'asc' },
    })
    for (const { accountId: _, matchId, ...game } of games) {
      add(accountId, name, SOLO, matchId, game)
    }
    // Un peu de Flex et de parties normales, sauf pour le deuxième compte de Zelkyn.
    const extra = name === 'Zelkyn du soir' ? [] : games.slice(-36)
    const flex: { win: boolean }[] = []
    for (const [index, { accountId: _, matchId, ...game }] of extra.entries()) {
      const queue = index % 9 === 0 ? NORMAL : FLEX
      const win = index % 7 < 4
      if (queue === FLEX) {
        flex.push({ win })
      }
      const later = (date: Date) => new Date(date.getTime() - 6 * HOUR)
      add(accountId, name, queue, `${matchId}_${queue}`, {
        ...game,
        win,
        startedAt: later(game.startedAt),
        endedAt: later(game.endedAt),
      })
    }

    await addState(prisma, accountId, games, flex)
  }
  await prisma.lolMatch.createMany({ data: [...matches.values()] })
  await prisma.lolSeat.createMany({ data: seats })
}

const none: Rank = { tier: null, division: null, leaguePoints: null }

/** Le bilan de chaque file, comme après une lecture chez Riot. */
async function addState(
  prisma: PrismaClient,
  accountId: string,
  solo: { win: boolean }[],
  flex: { win: boolean }[],
) {
  const readAt = new Date(Date.now() - 2 * MINUTE)
  const last = async (game: 'lol' | 'tft'): Promise<Rank> => {
    const found = await prisma.rankReading.findFirst({
      where: { accountId, game },
      orderBy: { at: 'desc' },
      select: { tier: true, division: true, leaguePoints: true },
    })
    return found ?? none
  }
  const league = (rank: Rank, games: { win: boolean }[]): League => {
    const wins = games.filter(({ win }) => win).length
    return { ...rank, wins, losses: games.length - wins }
  }
  const flexRank = flex.length
    ? rankOf(700 + flex.filter(({ win }) => win).length * 15)
    : none
  if (flex.length) {
    await prisma.rankReading.create({
      data: { accountId, game: 'flex', at: readAt, ...flexRank },
    })
  }
  const table = await prisma.tftGame.findMany({ where: { accountId } })
  const leagues: Record<Game, Leagues> = {
    lol: {
      main: league(await last('lol'), solo),
      flex: league(flexRank, flex),
    },
    tft: {
      main: league(
        await last('tft'),
        table.map(({ placement }) => ({ win: placement === 1 })),
      ),
    },
  }
  await prisma.profile.createMany({
    data: (['lol', 'tft'] as const).map((game) => ({
      accountId,
      game,
      readAt,
      triedAt: readAt,
      leagues: leagues[game] as unknown as Prisma.InputJsonValue,
    })),
  })
}
