import type {
  Head,
  Racer,
  Rank,
  RankBy,
  Reading,
  Row,
  Team,
  TeamBase,
  TeamsInput,
} from './api'
import {
  APEX,
  compareOn,
  longest,
  pairOf,
  pointsOf,
  rankAt,
  type Stat,
  sum,
  top,
  winrate,
} from './challenge.ts'

export const EMBLEMS = [
  'hourglass',
  'checker',
  'bolt',
  'ring',
  'cross',
  'waves',
  'star',
  'sunset',
] as const
export const TEAMS_MIN = 2
export const TEAMS_MAX = EMBLEMS.length
export const MEMBERS_MIN = 2
const PLAYERS_MAX = 50
/** Un défi compte 50 joueurs au plus. */
export const membersMax = (teams: number) => Math.floor(PLAYERS_MAX / teams)

const GAMES_TO_COUNT = 5
/** Parties à jouer avant d'entrer dans le rang moyen, comme sur le serveur. */
export const gamesToCount = (maxGames: number) =>
  Math.min(GAMES_TO_COUNT, maxGames || GAMES_TO_COUNT)

/** Les équipes telles que l'organisateur les a rangées, pour le formulaire. */
export const inputOf = ({
  teamSize,
  teams,
}: Pick<Head, 'teamSize' | 'teams'>): TeamsInput | null =>
  teamSize === null
    ? null
    : {
        size: teamSize,
        list: [...teams]
          .sort((a, b) => a.order - b.order)
          .map(({ id, name, emblem }) => ({ id, name, emblem })),
      }

/** Une équipe avec ses joueurs, du meilleur au moins bon. */
export type Squad<T extends Row = Row> = Team & { members: T[] }

export const squadsOf = <T extends Row>(teams: Team[], rows: T[]) =>
  teams.map(
    (team): Squad<T> => ({
      ...team,
      members: rows
        .filter(({ teamId }) => teamId === team.id)
        .sort((a, b) => (b.gain ?? 0) - (a.gain ?? 0)),
    }),
  )

export const teamScore = (
  { points, total }: Pick<Team, 'points' | 'total'>,
  rankBy: RankBy,
) => (rankBy === 'final' ? points : total)

/** Mon équipe contre celle à rattraper, ou contre celle qui nous suit. */
export const teamDuel = <T extends Team>(
  teams: T[],
  rankBy: RankBy,
  teamId?: string | null,
) =>
  pairOf(
    teams,
    ({ id }) => id === teamId,
    (team) => teamScore(team, rankBy),
  )

/** Un rang complet depuis des points, pour écrire une moyenne. */
export const fullRank = (points: number): Rank => ({
  ...rankAt(points),
  leaguePoints: points >= APEX ? points - APEX : points % 100,
})

/** Rang moyen des joueurs classés ; vide si personne ne l'est. */
export const averageRank = (ranks: (Rank | null)[]) => {
  const points = ranks.flatMap((rank) => (rank?.tier ? [pointsOf(rank)] : []))
  return points.length
    ? Math.round(sum(points, (one) => one) / points.length)
    : null
}

/** Les tailles de la plus grande et de la plus petite équipe, si elles diffèrent. */
export const gapOf = (sizes: number[]) => {
  const most = Math.max(...sizes)
  const least = Math.min(...sizes)
  return most > least ? { most, least } : undefined
}

/** Part de chaque joueur dans les LP pris, sans compter les pertes. */
export const shareOf = (row: Row, members: Row[]) => {
  const taken = sum(members, ({ gain }) => Math.max(0, gain ?? 0))
  return taken ? Math.max(0, row.gain ?? 0) / taken : 0
}

/** Équipes équilibrées : les meilleurs répartis en serpentin, en bougeant le moins de monde. */
export function balance(
  players: { userId: string; teamId: string | null; points: number | null }[],
  teams: TeamBase[],
) {
  const groups = teams.map(() => [] as typeof players)
  const ranked = [...players].sort(
    (a, b) => (b.points ?? -1) - (a.points ?? -1),
  )
  for (const [index, player] of ranked.entries()) {
    const round = Math.floor(index / teams.length)
    const step = index % teams.length
    groups[round % 2 ? teams.length - 1 - step : step]?.push(player)
  }
  const free = [...groups]
  const placed = new Map<string, string>()
  const stay = (group: typeof players, id: string) =>
    group.filter(({ teamId }) => teamId === id).length
  const left = [...teams]
  while (left.length > 0) {
    const best = top(
      left.flatMap((team) => free.map((group) => ({ team, group }))),
      ({ team, group }) => stay(group, team.id),
    )
    if (!best) {
      break
    }
    for (const { userId } of best.group) {
      placed.set(userId, best.team.id)
    }
    free.splice(free.indexOf(best.group), 1)
    left.splice(left.indexOf(best.team), 1)
  }
  return placed
}

/** La courbe d'une équipe : la somme de ses LP, ou son rang moyen. */
export function teamCurve(
  { members, counted }: Pick<Squad<Racer>, 'members' | 'counted'>,
  rankBy: RankBy,
) {
  const isFinal = rankBy === 'final'
  const drawn = members.filter(
    ({ curve, userId }) =>
      curve.length > 0 && (!isFinal || counted.includes(userId)),
  )
  const first = drawn.map(({ curve }) => pointsOf(curve[0] as Reading))
  const now = [...first]
  return drawn
    .flatMap(({ curve }, index) =>
      curve.map((reading) => ({ at: reading.at, index, reading })),
    )
    .sort((a, b) => a.at - b.at)
    .map(({ at, index, reading }) => {
      now[index] = pointsOf(reading)
      const total = sum(now, (points) => points)
      return {
        at,
        points: isFinal
          ? Math.round(total / drawn.length)
          : total - sum(first, (points) => points),
      }
    })
}

const gainOf = ({ gain }: Row) => gain ?? 0

/** Le carry, le boulet et les plus réguliers ; absents si personne ne le mérite. */
export function teamRecords<T extends Row>(squads: Squad<T>[]) {
  const shared = squads.filter(({ members }) => members.length > 1)
  const all = shared.flatMap((squad) =>
    squad.members.map((player) => ({
      squad,
      player,
      share: shareOf(player, squad.members),
    })),
  )
  const carry = top(
    [...all].sort((a, b) => gainOf(b.player) - gainOf(a.player)),
    ({ share }) => share,
  )
  // À zéro, celui qui n'a même pas de rang passe avant.
  const dead = top(
    all,
    ({ player }) => -gainOf(player) + (player.gain === null ? 0.5 : 0),
  )
  const steady = top(
    shared
      .filter(({ members }) => members.every(({ gain }) => gain !== null))
      .map((squad) => {
        const [best] = squad.members
        const worst = squad.members.at(-1)
        return {
          squad,
          best,
          worst,
          gap: best && worst ? gainOf(best) - gainOf(worst) : 0,
        }
      }),
    ({ gap }) => -gap,
  )
  return {
    carry: carry && carry.share > 0 ? carry : undefined,
    dead: dead && dead.player !== carry?.player ? dead : undefined,
    steady,
  }
}

const gamesOf = ({ members }: Squad<Racer>) =>
  sum(members, ({ games }) => games.length)
/** Le joueur à la plus longue série de victoires de l'équipe. */
export const hottestOf = ({ members }: Squad<Racer>) =>
  top(
    members.map((player) => ({ player, count: longest(player.games, true) })),
    ({ count }) => count,
  )

const STATS = {
  total: { of: ({ total }) => total },
  each: { of: ({ total, members }) => total / Math.max(1, members.length) },
  lp: { of: (squad) => squad.total / Math.max(1, gamesOf(squad)) },
  winrate: { of: (squad) => winrate(squad), isPercent: true },
  average: { of: ({ average }) => average ?? 8, low: true },
  games: { of: gamesOf, neutral: true },
  streak: { of: (squad) => hottestOf(squad)?.count ?? 0 },
} satisfies Record<string, Stat<Squad<Racer>>>
export type TeamStatKey = keyof typeof STATS

/** Les LP par joueur ne servent que si les tailles diffèrent, la place que sur TFT. */
export function compareTeams(
  a: Squad<Racer>,
  b: Squad<Racer>,
  { isTft }: { isTft: boolean },
) {
  const { total, each, lp, winrate: rate, average, games, streak } = STATS
  const stats: Partial<Record<TeamStatKey, Stat<Squad<Racer>>>> = {
    total,
    ...(a.members.length !== b.members.length && { each }),
    lp,
    winrate: rate,
    ...(isTft && { average }),
    games,
    streak,
  }
  return compareOn(stats as Record<TeamStatKey, Stat<Squad<Racer>>>, a, b)
}
