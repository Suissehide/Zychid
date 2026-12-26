import type { Game, Head, Racer, Rank, RankBy, Row } from './api'

const sum = (games: Game[], of: (game: Game) => number) =>
  games.reduce((total, game) => total + of(game), 0)

const top = <T>(items: T[], of: (item: T) => number) =>
  items.reduce<T | undefined>(
    (best, item) => (best === undefined || of(item) > of(best) ? item : best),
    undefined,
  )

export type Status = 'upcoming' | 'active' | 'done'

export const statusOf = (
  { startsAt, endsAt }: Pick<Head, 'startsAt' | 'endsAt'>,
  now = Date.now(),
): Status => {
  if (now < new Date(startsAt).getTime()) {
    return 'upcoming'
  }
  return now < new Date(endsAt).getTime() ? 'active' : 'done'
}

const TIERS = [
  'IRON',
  'BRONZE',
  'SILVER',
  'GOLD',
  'PLATINUM',
  'EMERALD',
  'DIAMOND',
]
const DIVISIONS = ['IV', 'III', 'II', 'I']
/** Premier point du rang Maître, sans division au-dessus. */
export const APEX = TIERS.length * 400

/** Même échelle que le serveur : 100 points par division. */
export const pointsOf = ({ tier, division, leaguePoints }: Rank) => {
  const step = TIERS.indexOf(tier ?? '')
  const base =
    step < 0
      ? APEX
      : step * 400 + Math.max(0, DIVISIONS.indexOf(division ?? '')) * 100
  return base + (leaguePoints ?? 0)
}

export const rankAt = (points: number) =>
  points >= APEX
    ? { tier: 'MASTER', division: null }
    : {
        tier: TIERS[Math.floor(points / 400)] ?? 'IRON',
        division: DIVISIONS[Math.floor((points % 400) / 100)] ?? 'IV',
      }

export const scoreBy = (row: Row, rankBy: RankBy) =>
  rankBy === 'final' ? row.points : row.gain

/** Le pseudo relie les comptes d'un joueur, le Riot ID les distingue. */
export const nameOf = ({
  displayName,
  alias,
}: Pick<Row, 'displayName' | 'alias'>) =>
  alias ? `${displayName} (${alias})` : displayName

/** La mieux placée des lignes d'un joueur. */
export const mineOf = <T extends Row>(rows: T[], userId?: string) =>
  rows.find((row) => row.userId === userId)

/** Une ligne par joueur, la mieux placée. */
export const playersOf = <T extends Row>(rows: T[]) =>
  rows.filter((row) => mineOf(rows, row.userId) === row)

/** Moi contre le joueur à rattraper, ou contre celui qui me suit si je mène. */
export function duelOf<T extends Row>(
  rows: T[],
  rankBy: RankBy,
  userId?: string,
) {
  const ranked = playersOf(rows.filter(({ place }) => place !== null))
  const mine = ranked.findIndex((row) => row.userId === userId)
  const left = ranked[mine > 0 ? mine - 1 : mine === 0 ? 1 : 0]
  const right = ranked[mine >= 0 ? mine : 1]
  if (!(left && right)) {
    return null
  }
  const gap = Math.abs(
    (scoreBy(left, rankBy) ?? 0) - (scoreBy(right, rankBy) ?? 0),
  )
  const kind: 'watch' | 'ahead' | 'behind' =
    mine < 0 ? 'watch' : mine === 0 ? 'ahead' : 'behind'
  return { left, right, gap, kind }
}

/** Voisins à la même valeur : le winrate les a départagés, ou rien. */
export const tie = (rows: Row[], rankBy: RankBy) =>
  rows.flatMap((second, index) => {
    const first = rows[index - 1]
    return first &&
      second.place !== null &&
      first.wins + first.losses + second.wins + second.losses > 0 &&
      scoreBy(first, rankBy) === scoreBy(second, rankBy)
      ? [{ first, second, isPerfect: first.place === second.place }]
      : []
  })

export const winrate = ({ wins, losses }: Pick<Row, 'wins' | 'losses'>) =>
  wins + losses ? wins / (wins + losses) : 0

/** LP pris ou perdus chaque jour, à l'heure de celui qui regarde. */
export function dailyLp(
  { curve }: Pick<Racer, 'curve'>,
  from: number,
  to: number,
) {
  const days: { day: number; lp: number }[] = []
  const day = new Date(from)
  day.setHours(0, 0, 0, 0)
  let before = curve[0] ? pointsOf(curve[0]) : 0
  while (day.getTime() <= to) {
    const start = day.getTime()
    day.setDate(day.getDate() + 1)
    const last = curve.filter(({ at }) => at < day.getTime()).at(-1)
    const points = last ? pointsOf(last) : before
    days.push({ day: start, lp: points - before })
    before = points
  }
  return days
}

const longest = (games: Game[], win: boolean) => {
  let run = 0
  let best = 0
  for (const game of games) {
    run = game.win === win ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

const isNight = ({ startedAt }: Game) => new Date(startedAt).getHours() < 6
const STUCK_FROM = 10
const FEED_FROM = 7

/** Les records du groupe ; un record que personne ne mérite reste absent. */
export function records(players: Racer[], from: number, to: number) {
  const best = <T>(
    of: (player: Racer) => T,
    score: (value: T) => number,
    least: number,
  ) => {
    const found = top(
      players.map((player) => ({ player, value: of(player) })),
      ({ value }) => score(value),
    )
    return found && score(found.value) >= least ? found : undefined
  }
  const same = (count: number) => count
  const fire = best(({ games }) => longest(games, true), same, 2)
  const comeback = best(
    (player) => top(dailyLp(player, from, to), ({ lp }) => lp),
    (day) => day?.lp ?? 0,
    1,
  )
  const noLife = best(({ games }) => games.length, same, 1)
  const stuck = best(
    ({ games, rank, start }) =>
      rank && rank.tier === start?.tier && rank.division === start.division
        ? games.length
        : 0,
    same,
    STUCK_FROM,
  )
  const feeder = best(
    ({ games }) => top(games, ({ deaths, kills }) => deaths - kills / 100),
    (game) => game?.deaths ?? 0,
    FEED_FROM,
  )
  const night = best(({ games }) => games.filter(isNight).length, same, 1)
  return {
    ...(fire && {
      fire: {
        player: fire.player,
        count: fire.value,
        isOngoing: fire.player.streak === fire.value,
      },
    }),
    ...(comeback?.value && {
      comeback: { player: comeback.player, ...comeback.value },
    }),
    ...(noLife && { noLife: { player: noLife.player, count: noLife.value } }),
    ...(stuck && { stuck: { player: stuck.player, count: stuck.value } }),
    ...(feeder?.value && {
      feeder: { player: feeder.player, game: feeder.value },
    }),
    ...(night && { night: { player: night.player, count: night.value } }),
  }
}

/** Matin, après-midi, soir, nuit ; du lundi au dimanche. */
export function hours(players: Pick<Racer, 'games'>[]) {
  const grid = Array.from({ length: 4 }, () => Array<number>(7).fill(0))
  for (const { startedAt } of players.flatMap(({ games }) => games)) {
    const date = new Date(startedAt)
    const slot = (Math.floor(date.getHours() / 6) + 3) % 4
    const row = grid[slot]
    const day = (date.getDay() + 6) % 7
    if (row) {
      row[day] = (row[day] ?? 0) + 1
    }
  }
  return grid
}

export function picks(games: Game[], limit: number) {
  const found = new Map<
    number,
    { championId: number; games: number; wins: number }
  >()
  for (const { championId, win } of games) {
    const one = found.get(championId) ?? { championId, games: 0, wins: 0 }
    one.games += 1
    one.wins += win ? 1 : 0
    found.set(championId, one)
  }
  return [...found.values()]
    .sort((a, b) => b.games - a.games || b.wins - a.wins)
    .slice(0, limit)
}

/** Chaque stat, et si le plus petit l'emporte. Le nombre de parties ne se gagne pas. */
const STATS = {
  winrate: { of: (one: Racer) => winrate(one) },
  games: { of: ({ games }: Racer) => games.length, neutral: true },
  lp: { of: ({ gain, games }: Racer) => (gain ?? 0) / games.length },
  kda: {
    of: ({ games }: Racer) =>
      sum(games, (g) => g.kills + g.assists) /
      Math.max(
        1,
        sum(games, (g) => g.deaths),
      ),
  },
  kills: {
    of: ({ games }: Racer) => sum(games, (g) => g.kills) / games.length,
  },
  deaths: {
    of: ({ games }: Racer) => sum(games, (g) => g.deaths) / games.length,
    low: true,
  },
  cs: {
    of: ({ games }: Racer) =>
      sum(games, (g) => g.cs) / (sum(games, (g) => g.duration) / 60),
  },
  vision: {
    of: ({ games }: Racer) =>
      sum(games, (g) => g.vision) / (sum(games, (g) => g.duration) / 60),
  },
  streak: { of: ({ games }: Racer) => longest(games, true) },
  tilt: { of: ({ games }: Racer) => longest(games, false), low: true },
} satisfies Record<
  string,
  { of: (one: Racer) => number; low?: boolean; neutral?: boolean }
>
export type StatKey = keyof typeof STATS

/** À n'appeler que si les deux ont joué. */
export function compare(a: Racer, b: Racer) {
  const rows = (Object.keys(STATS) as StatKey[]).map((key) => {
    const stat: {
      of: (one: Racer) => number
      low?: boolean
      neutral?: boolean
    } = STATS[key]
    const values = [stat.of(a), stat.of(b)] as const
    // Comme à l'écran : deux chiffres identiques ne se départagent pas.
    const [one = 0, two = 0] = values.map((value) =>
      Number(value.toFixed(key === 'winrate' ? 2 : 1)),
    )
    const isFirst = stat.low ? one < two : one > two
    const better: 0 | 1 | null =
      stat.neutral || one === two ? null : isFirst ? 0 : 1
    return { key, values, better }
  })
  const won = (side: 0 | 1) =>
    rows.filter(({ better }) => better === side).length
  return { rows, score: [won(0), won(1)] as const }
}

/** Leurs parties l'un contre l'autre, la plus récente d'abord. */
export const meetings = (a: Racer, b: Racer) =>
  a.games
    .flatMap((game) => {
      const other = b.games.find(({ matchId }) => matchId === game.matchId)
      return other && other.teamId !== game.teamId
        ? [[game, other] as const]
        : []
    })
    .reverse()
