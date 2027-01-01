import type { RunGame } from '../../../generated/client'
import { current, type Roulette, type RunState } from './engine'

type PlayedGame = Pick<
  RunGame,
  | 'matchId'
  | 'number'
  | 'championId'
  | 'win'
  | 'remake'
  | 'kills'
  | 'deaths'
  | 'assists'
  | 'cs'
  | 'duration'
  | 'roulette'
>

export interface PlayedRun {
  id: string
  name: string
  endedAt: Date | null
  starters: number[]
  state: RunState
  /** De la plus ancienne à la plus récente. */
  games: PlayedGame[]
}

interface Feat {
  value: number
  championId?: number
}

const sum = (games: PlayedGame[], of: (game: PlayedGame) => number) =>
  games.reduce((total, game) => total + of(game), 0)

const best = (feats: Feat[]) =>
  feats.reduce<Feat>((top, feat) => (feat.value > top.value ? feat : top), {
    value: 0,
  })

function bestStreak(games: PlayedGame[]) {
  let streak = 0
  let longest = 0
  for (const { win } of games) {
    streak = win ? streak + 1 : 0
    longest = Math.max(longest, streak)
  }
  return longest
}

/** Parties du run traversées par chaque champion, équipe et stockage compris. */
function survivals({ starters, state, games }: PlayedRun): Feat[] {
  // Une roulette pas encore lancée reste secrète.
  const joined = new Map(starters.map((id) => [id, 0]))
  for (const { roulette, number } of games) {
    const winner = (roulette as Roulette | null)?.winner
    if (winner && number && !state.pending.includes(winner)) {
      joined.set(winner, number)
    }
  }
  const fell = new Map(
    state.fallen.map(({ championId, game }) => [championId, game - 1]),
  )
  return [...joined].map(([championId, since]) => ({
    championId,
    value: (fell.get(championId) ?? state.games) - since,
  }))
}

const FEATS = {
  wins: ({ state }: PlayedRun) => ({ value: state.wins }),
  games: ({ state }: PlayedRun) => ({ value: state.games }),
  captures: ({ state }: PlayedRun) => ({ value: state.captures }),
  streak: ({ games }: PlayedRun) => ({ value: bestStreak(games) }),
  survival: (run: PlayedRun) => best(survivals(run)),
  kills: ({ games }: PlayedRun) =>
    best(games.map(({ championId, kills: value }) => ({ championId, value }))),
} satisfies Record<string, (run: PlayedRun) => Feat>

/** À égalité, le run le plus ancien garde le record. */
function recordOf(runs: PlayedRun[], of: (run: PlayedRun) => Feat) {
  let record = null
  for (const run of runs) {
    const feat = of(run)
    if (feat.value > (record?.value ?? 0)) {
      record = {
        ...feat,
        run: { id: run.id, name: run.name, isOver: run.endedAt !== null },
      }
    }
  }
  return record
}

function championRow(championId: number, all: PlayedGame[], lost: number) {
  const games = all.filter((game) => game.championId === championId)
  const count = games.length
  const wins = games.filter((game) => game.win).length
  const [kills, deaths, assists, cs, duration] = (
    ['kills', 'deaths', 'assists', 'cs', 'duration'] as const
  ).map((key) => sum(games, (game) => game[key])) as [
    number,
    number,
    number,
    number,
    number,
  ]
  return {
    championId,
    games: count,
    wins,
    winrate: wins / count,
    kills: kills / count,
    deaths: deaths / count,
    assists: assists / count,
    kda: (kills + assists) / Math.max(1, deaths),
    cs: cs / Math.max(1, duration / 60),
    minutes: Math.round(duration / count / 60),
    /** Fois où il est mort ou parti, tous runs confondus. */
    lost,
  }
}

/** Le bilan d'un joueur sur tous ses runs, du plus ancien au plus récent. */
export function summarize(list: PlayedRun[]) {
  const runs = list.map((run) => ({
    ...run,
    state: current(run.state),
    games: run.games.filter((game) => !game.remake),
  }))
  // Une partie peut compter dans plusieurs runs : elle n'est jouée qu'une fois.
  const games = [
    ...new Map(
      runs.flatMap((run) => run.games).map((game) => [game.matchId, game]),
    ).values(),
  ]
  const fallen = runs.flatMap((run) => run.state.fallen)
  const lostOf = (id: number) =>
    fallen.filter(({ championId }) => championId === id).length
  return {
    runs: runs.length,
    over: runs.filter((run) => run.endedAt).length,
    games: games.length,
    wins: games.filter((game) => game.win).length,
    minutes: Math.round(sum(games, (game) => game.duration) / 60),
    captures: runs.reduce((total, run) => total + run.state.captures, 0),
    died: fallen.filter(({ cause }) => cause === 'died').length,
    left: fallen.filter(({ cause }) => cause === 'left').length,
    records: {
      wins: recordOf(runs, FEATS.wins),
      games: recordOf(runs, FEATS.games),
      captures: recordOf(runs, FEATS.captures),
      streak: recordOf(runs, FEATS.streak),
      survival: recordOf(runs, FEATS.survival),
      kills: recordOf(runs, FEATS.kills),
    },
    champions: [...new Set(games.map((game) => game.championId))]
      .map((id) => championRow(id, games, lostOf(id)))
      .sort((a, b) => b.games - a.games || b.winrate - a.winrate),
  }
}
