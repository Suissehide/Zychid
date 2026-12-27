import type { Racer, TftGame } from './api'
import {
  bestOf,
  compareOn,
  longest,
  type Stat,
  sum,
  winrate,
} from './challenge.ts'

export const PLACES = [1, 2, 3, 4, 5, 6, 7, 8]
export const isTop4 = (placement: number) => placement <= 4

/** Combien de fois chaque place, de la 1re à la 8e. */
export const spread = (games: TftGame[]) =>
  PLACES.map(
    (place) => games.filter(({ placement }) => placement === place).length,
  )

export interface Used {
  id: string
  games: number
  /** Place moyenne des parties où il a servi. */
  average: number
}

const usedIn = (
  games: TftGame[],
  idsOf: (game: TftGame) => (string | undefined)[],
) => {
  const found = new Map<string, number[]>()
  for (const game of games) {
    for (const id of new Set(idsOf(game))) {
      if (id) {
        found.set(id, [...(found.get(id) ?? []), game.placement])
      }
    }
  }
  return [...found]
    .map(
      ([id, places]): Used => ({
        id,
        games: places.length,
        average: sum(places, (place) => place) / places.length,
      }),
    )
    .sort((a, b) => b.games - a.games || a.average - b.average)
}

/** Le trait principal de chaque partie. */
export const traitsOf = (games: TftGame[]) =>
  usedIn(games, ({ traits }) => [traits[0]?.id])

export const unitsOf = (games: TftGame[]) =>
  usedIn(games, ({ units }) => units.map(({ id }) => id))

/** La première partie du défi sur un nouveau set, qui a fait baisser les rangs. */
export function newSetAt(players: Racer<TftGame>[]) {
  const games = players.flatMap((player) => player.games)
  const first = Math.min(...games.map(({ set }) => set))
  const later = games.filter(({ set }) => set > first)
  return later.length
    ? Math.min(...later.map(({ startedAt }) => startedAt))
    : undefined
}

/** Celui qui finit le plus souvent dernier. */
export const eighthOf = (players: Racer<TftGame>[]) =>
  bestOf(
    players,
    ({ games }) => spread(games)[7] ?? 0,
    (count) => count,
    2,
  )

const STATS = {
  top4: { of: (one) => winrate(one), isPercent: true },
  games: { of: ({ games }) => games.length, neutral: true },
  average: { of: ({ average }) => average ?? 8, low: true },
  firsts: { of: ({ games }) => spread(games)[0] ?? 0 },
  lp: { of: ({ gain, games }) => (gain ?? 0) / games.length },
  streak: { of: ({ games }) => longest(games, true) },
  tilt: { of: ({ games }) => longest(games, false), low: true },
} satisfies Record<string, Stat<Racer<TftGame>>>
export type TftStatKey = keyof typeof STATS

/** À n'appeler que si les deux ont joué. */
export const compareTft = (a: Racer<TftGame>, b: Racer<TftGame>) =>
  compareOn<TftStatKey, Racer<TftGame>>(STATS, a, b)

/** Leurs parties à la même table, la plus récente d'abord. */
export const tables = (a: Racer<TftGame>, b: Racer<TftGame>) =>
  a.games
    .flatMap((game) => {
      const other = b.games.find(({ matchId }) => matchId === game.matchId)
      return other ? [[game, other] as const] : []
    })
    .reverse()

/** « DA_Arcanist19 » dans les images, « TFT19_Arcanist » dans les parties : la même pièce. */
const bare = (id: string) =>
  id.replace(/^(DA|TFT)\d*_/i, '').replace(/\d+/g, '')
export const keyOf = (id: string) => bare(id).replaceAll('_', '').toLowerCase()

/** Un nom lisible quand Riot ne décrit plus la pièce, par exemple après un nouveau set. */
export const readable = (id: string) =>
  bare(id)
    .replaceAll('_', ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
