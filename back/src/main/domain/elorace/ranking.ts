/** Règles du classement. Toutes les dates sont en millisecondes. */

export interface Rank {
  tier: string | null
  division: string | null
  leaguePoints: number | null
}

export interface Reading extends Rank {
  at: number
}

export interface Played {
  matchId: string
  /** Sur TFT, un top 4. */
  win: boolean
  remake: boolean
  duration: number
  startedAt: number
  endedAt: number
  /** Sur TFT, de 1 à 8. */
  placement?: number
  /** Sur TFT : chaque nouveau set fait baisser tous les rangs. */
  set?: number
}

/** Lectures et parties de la plus ancienne à la plus récente. */
interface Account<G extends Played> {
  id: string
  readings: Reading[]
  games: G[]
}

export interface Racer<G extends Played = Played> {
  id: string
  joinedAt: number
  accounts: Account<G>[]
}

export type RankBy = 'final' | 'progress'

export interface Rules {
  game: 'lol' | 'tft'
  startsAt: number
  endsAt: number
  maxGames: number
  rankBy: RankBy
}

const DAY_MS = 24 * 60 * 60 * 1000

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

/** Au-dessus de Diamant, il n'y a plus de division : seuls les LP départagent. */
export const pointsOf = ({ tier, division, leaguePoints }: Rank) => {
  if (!tier) {
    return null
  }
  const step = TIERS.indexOf(tier)
  const base =
    step < 0
      ? TIERS.length * 400
      : step * 400 + Math.max(0, DIVISIONS.indexOf(division ?? '')) * 100
  return base + (leaguePoints ?? 0)
}

/** Le rang à un moment donné : la lecture suivante si une partie a fini depuis la dernière. */
const rankAt = (readings: Reading[], games: Played[], limit: number) => {
  const last = readings.findLast(({ at }) => at <= limit)
  const next = readings.find(({ at }) => at > limit)
  const isStale = games.some(
    ({ endedAt }) => endedAt <= limit && endedAt > (last?.at ?? 0),
  )
  return last && !(isStale && next) ? last : next
}

/** Première lecture du défi, ou celle de l'inscription si une partie est passée avant. */
const startOf = (readings: Reading[], games: Played[], from: number) => {
  const next = readings.find(({ at }) => at >= from)
  const last = readings.findLast(({ at }) => at < from)
  const isLate = !next || games.some(({ endedAt }) => endedAt <= next.at)
  const first = (isLate && last) || next
  // Non classé au départ : tout commence au premier rang.
  return readings.find(({ at, tier }) => first && at >= first.at && tier)
}

const streakOf = (games: Played[]) => {
  const last = games.at(-1)
  if (!last) {
    return 0
  }
  const broken = games.findLastIndex(({ win }) => win !== last.win)
  const length = games.length - 1 - broken
  return last.win ? length : -length
}

const highest = (readings: Reading[]) =>
  readings.reduce<Reading | undefined>(
    (best, one) =>
      (pointsOf(one) ?? -1) > (best ? (pointsOf(best) ?? -1) : -1) ? one : best,
    undefined,
  )

const byNumber = (a: number | null, b: number | null) =>
  (b ?? Number.NEGATIVE_INFINITY) === (a ?? Number.NEGATIVE_INFINITY)
    ? 0
    : (b ?? Number.NEGATIVE_INFINITY) - (a ?? Number.NEGATIVE_INFINITY)

/** Place moyenne, vide sur LoL ou tant que rien n'est joué. */
const averageOf = (games: Played[]) => {
  const places = games.flatMap(({ placement }) => placement ?? [])
  return places.length
    ? places.reduce((sum, one) => sum + one, 0) / places.length
    : null
}

/** La course d'un compte : ses parties, son rang et son maximum à lui. */
const raceOf = <G extends Played>(
  rules: Rules,
  { id: userId, joinedAt }: Racer<G>,
  account: Account<G>,
  now: number,
) => {
  const { id, readings } = account
  const from = Math.max(rules.startsAt, joinedAt)
  const end = Math.min(rules.endsAt, now)
  const played = account.games.filter(({ remake }) => !remake)
  const games = played
    .filter(({ startedAt, endedAt }) => startedAt >= from && endedAt <= end)
    .sort((a, b) => a.endedAt - b.endedAt)
    .slice(0, rules.maxGames)
  const isFull = games.length === rules.maxGames
  const limit = isFull ? (games.at(-1)?.endedAt ?? end) : end

  const rank = rankAt(readings, played, limit)
  const start = startOf(readings, games, from)
  const points = rank ? pointsOf(rank) : null
  const startPoints = start ? pointsOf(start) : null
  const isPlaced = points !== null && startPoints !== null
  const curve =
    start && rank
      ? readings.filter(
          ({ at, tier }) => tier && at >= start.at && at <= rank.at,
        )
      : []
  const wins = games.filter(({ win }) => win).length
  return {
    id,
    userId,
    rank: points === null ? null : (rank ?? null),
    points,
    start: start ?? null,
    best: highest(curve) ?? null,
    gain: isPlaced ? points - startPoints : null,
    curve,
    games,
    wins,
    losses: games.length - wins,
    average: averageOf(games),
    streak: streakOf(games),
    isFull,
  }
}

/** Un joueur sans compte garde une ligne vide, pour qu'on le voie encore. */
const accountsOf = <G extends Played>({
  id,
  accounts,
}: Racer<G>): Account<G>[] =>
  accounts.length ? accounts : [{ id, readings: [], games: [] }]

type Race = ReturnType<typeof raceOf>

const winrate = ({ wins, games }: Race) =>
  games.length ? wins / games.length : 0

/** Classement des comptes à un moment donné. À égalité, le winrate ou la place moyenne, puis la même place. */
export function standings<G extends Played>(
  rules: Rules,
  racers: Racer<G>[],
  now: number,
) {
  // La plus petite place moyenne gagne ; sans partie, on passe derrière.
  const tiebreak = (race: Race) =>
    rules.game === 'tft'
      ? -(race.average ?? Number.POSITIVE_INFINITY)
      : winrate(race)
  const value = (race: Race) =>
    rules.rankBy === 'final' ? race.points : race.gain
  const compare = (a: Race, b: Race) =>
    byNumber(value(a), value(b)) || byNumber(tiebreak(a), tiebreak(b))
  const races = racers
    .flatMap((racer) =>
      accountsOf(racer).map((account) => raceOf(rules, racer, account, now)),
    )
    .sort(compare)
  return races.map((race) => ({
    ...race,
    place:
      value(race) === null
        ? null
        : races.findIndex((other) => compare(other, race) === 0) + 1,
  }))
}

/** Le classement, et les places gagnées ou perdues depuis la veille. */
export function withMoves<G extends Played>(
  rules: Rules,
  racers: Racer<G>[],
  now: number,
) {
  const at = Math.min(now, rules.endsAt)
  const before = new Map(
    standings(rules, racers, Math.max(rules.startsAt, at - DAY_MS)).map(
      ({ id, place }) => [id, place],
    ),
  )
  return standings(rules, racers, now).map((row) => {
    const previous = before.get(row.id)
    return { ...row, move: previous && row.place ? previous - row.place : 0 }
  })
}

/** LP de chaque partie : connus si elle est seule entre deux lectures. */
export function gains(readings: Reading[], games: Played[]) {
  const found = new Map<string, number>()
  for (const [index, after] of readings.entries()) {
    const before = readings[index - 1]
    const between = before
      ? games.filter(
          ({ endedAt, remake }) =>
            !remake && endedAt > before.at && endedAt <= after.at,
        )
      : []
    const [only] = between
    const last = only && games[games.indexOf(only) - 1]
    // La baisse des rangs d'un nouveau set n'est pas une perte de LP.
    const isReset = last && last.set !== only.set
    const points = pointsOf(after)
    const previous = before ? pointsOf(before) : null
    if (
      only &&
      !isReset &&
      between.length === 1 &&
      points !== null &&
      previous !== null
    ) {
      found.set(only.matchId, points - previous)
    }
  }
  return found
}
