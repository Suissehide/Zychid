import type { User } from '../src/generated/client'
import type { PrismaClient } from '../src/main/infra/orm/prisma'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const LOSS_LP = 16
/** Le deuxième compte de Léo, avec sa propre ligne. */
const SECOND = 'Léo du soir'

const TIERS = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM']
const DIVISIONS = ['IV', 'III', 'II', 'I']
const rankOf = (points: number) => ({
  tier: TIERS[Math.floor(points / 400)] ?? 'IRON',
  division: DIVISIONS[Math.floor((points % 400) / 100)] ?? 'IV',
  leaguePoints: points % 100,
})

/** Tirage toujours identique d'un lancement à l'autre. */
const createDraw = (seed: number) => {
  let state = seed
  return () => {
    state = (state * 48_271) % 2_147_483_647
    return state / 2_147_483_647
  }
}

interface Season {
  /** Points au départ (Or IV = 1200) ; vide tant que le joueur n'est pas classé. */
  start: number | null
  gain: number
  wins: number
  losses: number
  /** Victoires ou défaites d'affilée à la fin. */
  streak: number
  champions: string[]
  /** Heure des premières parties de la journée. */
  hour: number
}

type Game = ReturnType<typeof gamesOf>[number]

/** Victoires et défaites mélangées, avec la série voulue à la fin. */
function resultsOf({ wins, losses, streak }: Season, draw: () => number) {
  const isHot = streak > 0
  const length = Math.abs(streak)
  let won = wins - (isHot ? length : 0)
  let lost = losses - (isHot ? 0 : length)
  const results: boolean[] = []
  while (won + lost > 0) {
    // La partie juste avant la série va dans l'autre sens.
    const isLast = won + lost === 1 || (isHot ? lost : won) === 1
    const win = isLast && won + lost > 1 ? isHot : draw() < won / (won + lost)
    const canWin = win ? won > 0 : lost === 0
    results.push(canWin)
    won -= canWin ? 1 : 0
    lost -= canWin ? 0 : 1
  }
  return [...results, ...Array.from({ length }, () => isHot)]
}

function gamesOf(
  season: Season,
  name: string,
  { from, to }: { from: number; to: number },
  id: (key: string) => number,
) {
  const draw = createDraw(
    name.length * 7919 + season.wins * 104_729 + (from % 7),
  )
  const results = resultsOf(season, draw)
  const days = Math.max(1, Math.floor((to - from) / DAY))
  const winLp = (season.gain + LOSS_LP * season.losses) / season.wins
  let sum = 0
  return results.map((win, index) => {
    // Réparties sur les jours, à la suite dans une même soirée.
    const day = Math.floor((index * days) / results.length)
    const first = Math.ceil((day * results.length) / days)
    const at = new Date(from + day * DAY)
    at.setHours(season.hour, Math.floor(draw() * 9), 0, 0)
    const minutes = 22 + Math.floor(draw() * 16)
    const endedAt = Math.min(
      at.getTime() + (index - first) * 48 * MINUTE + minutes * MINUTE,
      to - (results.length - index) * 45 * MINUTE,
    )
    sum += win ? winLp : -LOSS_LP
    const best = season.champions[0] ?? 'Ahri'
    const other = season.champions[Math.floor(draw() * season.champions.length)]
    return {
      points: season.start === null ? null : season.start + Math.round(sum),
      matchId: `DEMO_${name}_${from}_${index}`,
      championId: id(draw() < 0.4 ? best : (other ?? best)),
      win,
      remake: false,
      kills: Math.floor(draw() * (win ? 13 : 7)),
      deaths: Math.floor(draw() * (win ? 6 : 11)) + 1,
      assists: Math.floor(draw() * 16),
      cs: Math.floor(minutes * (4.5 + draw() * 3.5)),
      vision: Math.floor(minutes * (0.5 + draw())),
      duration: minutes * 60,
      teamId: draw() < 0.5 ? 100 : 200,
      startedAt: new Date(endedAt - minutes * MINUTE),
      endedAt: new Date(endedAt),
    }
  })
}

/** Quelques parties l'un contre l'autre : même match, résultat inverse. */
function meet(mine: Game[], theirs: Game[], count: number) {
  let left = count
  for (const game of theirs) {
    const [near] = [...mine].sort(
      (a, b) =>
        Math.abs(a.endedAt.getTime() - game.endedAt.getTime()) -
        Math.abs(b.endedAt.getTime() - game.endedAt.getTime()),
    )
    if (left > 0 && near && near.win !== game.win) {
      const { matchId, duration, startedAt, endedAt } = game
      Object.assign(near, { matchId, duration, startedAt, endedAt })
      near.teamId = 300 - game.teamId
      left -= 1
    }
  }
}

/** Les défis de démonstration, vus par le premier joueur. */
export async function addChallenges(
  prisma: PrismaClient,
  users: Record<string, User>,
  id: (key: string) => number,
) {
  const now = Date.now()
  const user = (name: string) => {
    const found = users[name === SECOND ? 'Léo' : name]
    if (!found) {
      throw new Error(`Joueur inconnu : ${name}`)
    }
    return found.id
  }
  const dayAt = (days: number, hour = 0) => {
    const date = new Date(now + days * DAY)
    date.setHours(hour, 0, 0, 0)
    return date
  }
  const current = { from: dayAt(-22).getTime(), to: now - 12 * MINUTE }
  const past = { from: dayAt(-75).getTime(), to: dayAt(-48).getTime() }
  const season = (
    start: number | null,
    gain: number,
    [wins, losses, streak]: [number, number, number],
    champions: string,
    hour: number,
  ): Season => ({
    start,
    gain,
    wins,
    losses,
    streak,
    champions: champions.split(' '),
    hour,
  })
  const seasons: Record<string, Season> = {
    Mira: season(1152, 412, [31, 22, 4], 'Zyra Lux Morgana Sona', 20),
    Léo: season(1125, 355, [40, 35, 1], 'Garen Yasuo Ahri Lux', 19),
    Sacha: season(1131, 290, [28, 24, -1], 'Jinx Ashe Vi', 21),
    Noé: season(935, 240, [50, 50, 1], 'Yasuo Thresh Leona', 14),
    Inès: season(855, 185, [22, 19, 2], 'Ahri Lux Soraka', 0),
    [SECOND]: season(745, 105, [18, 12, 2], 'Lux Ahri', 23),
    Tom: season(710, 120, [30, 31, -2], 'Teemo Yasuo Annie', 17),
    Jade: season(665, 90, [14, 12, 1], 'Leona Soraka Braum', 13),
    Eliott: season(null, 0, [2, 1, 1], 'Teemo Garen', 18),
  }
  const autumn: Record<string, Season> = {
    Léo: season(905, 298, [36, 29, 3], 'Garen Ahri Yasuo', 19),
    Mira: season(960, 192, [24, 21, -1], 'Zyra Lux Sona', 20),
    Sacha: season(1010, 71, [19, 18, -2], 'Jinx Vi', 21),
    Tom: season(702, -36, [12, 15, 1], 'Teemo Annie', 17),
  }

  const accounts: Record<string, string> = {}
  for (const name of Object.keys(seasons)) {
    const { id: accountId } =
      (await prisma.riotAccount.findFirst({
        where: {
          userId: user(name),
          ...(name === SECOND && { gameName: SECOND }),
        },
        orderBy: { puuid: 'asc' },
      })) ??
      (await prisma.riotAccount.create({
        data: {
          puuid: `demo-${name}`,
          gameName: name,
          tagLine: 'DEMO',
          region: 'euw1',
          userId: user(name),
        },
      }))
    accounts[name] = accountId
  }
  const accountOf = (name: string) => accounts[name] ?? ''

  for (const [all, span] of [
    [autumn, past],
    [seasons, current],
  ] as const) {
    const played = Object.entries(all).map(([name, one]) => ({
      name,
      start: one.start,
      games: gamesOf(one, name, span, id),
    }))
    const gamesBy = (name: string) =>
      played.find((one) => one.name === name)?.games ?? []
    meet(gamesBy('Léo'), gamesBy('Mira'), 5)
    for (const { name, start, games } of played) {
      const accountId = accountOf(name)
      const last = games.at(-1)?.points ?? null
      const none = { tier: null, division: null, leaguePoints: null }
      const reading = (at: number, points: number | null) => ({
        accountId,
        at: new Date(at),
        ...(points === null ? none : rankOf(points)),
      })
      await prisma.rankedGame.createMany({
        data: games.map(({ points: _, ...game }) => ({ accountId, ...game })),
      })
      await prisma.rankReading.createMany({
        data: [
          reading(span.from - DAY, start),
          ...games.map(({ endedAt, points }) =>
            reading(endedAt.getTime() + 3 * MINUTE, points),
          ),
          reading(span.to + 10 * MINUTE, last),
        ],
      })
      await prisma.riotAccount.update({
        where: { id: accountId },
        data: last === null ? none : rankOf(last),
      })
    }
  }

  const add = (
    name: string,
    names: string[],
    startsAt: Date,
    endsAt: Date,
    more: {
      rankBy?: 'final' | 'progress'
      isPublic?: boolean
      maxGames?: number
      favourite?: boolean
      second?: boolean
    } = {},
  ) =>
    prisma.challenge.create({
      data: {
        name,
        startsAt,
        endsAt,
        maxGames: more.maxGames ?? 100,
        rankBy: more.rankBy ?? 'final',
        isPublic: more.isPublic ?? true,
        inviteCode: `demo-${name.toLowerCase().replaceAll(/[^a-z]+/g, '-')}`,
        inviteExpiresAt: new Date(now + 30 * DAY),
        ownerId: user(names[0] ?? ''),
        readAt: new Date(now - 2 * MINUTE),
        triedAt: new Date(now - 2 * MINUTE),
        // Fermé pour que le serveur ne cherche pas ces faux comptes chez Riot.
        closedAt: new Date(),
        favourites: more.favourite
          ? { create: { userId: user('Léo') } }
          : undefined,
        participants: {
          create: names.map((one, index) => ({
            userId: user(one),
            joinedAt: new Date(
              Math.min(startsAt.getTime(), now) - DAY + index * MINUTE,
            ),
            accounts: {
              create: [
                one,
                ...(more.second && one === 'Léo' ? [SECOND] : []),
              ].map((account) => ({ accountId: accountOf(account) })),
            },
          })),
        },
      },
    })
  const start = new Date(current.from)
  await add(
    'Course de Noël',
    ['Léo', 'Mira', 'Sacha', 'Noé', 'Inès', 'Tom', 'Jade', 'Eliott'],
    start,
    dayAt(6, 23),
    { favourite: true, second: true },
  )
  await add('Duel de décembre', ['Noé', 'Léo'], start, dayAt(9, 23), {
    rankBy: 'progress',
    isPublic: false,
    maxGames: 200,
  })
  await add(
    'Les bronzes debout',
    ['Tom', 'Jade', 'Eliott'],
    start,
    dayAt(12, 23),
    { rankBy: 'progress', favourite: true },
  )
  await add('Janvier à fond', ['Léo', 'Mira'], dayAt(4, 18), dayAt(32), {
    isPublic: false,
  })
  await add(
    'Course d’automne',
    ['Mira', 'Léo', 'Sacha', 'Tom'],
    new Date(past.from),
    new Date(past.to + HOUR),
  )
}
