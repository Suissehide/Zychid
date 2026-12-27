import type { LolQueue, ProfileGame, Role } from './api'
import { sum } from './challenge.ts'

export const ROLES: Role[] = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']
/** En dessous, un adversaire ne dit rien. */
const FACED_FROM = 3

type Score = Pick<ProfileGame, 'kills' | 'deaths' | 'assists'>

export const ratioOf = ({ kills, deaths, assists }: Score) =>
  (kills + assists) / Math.max(1, deaths)

export const inQueue = (games: ProfileGame[], queue?: LolQueue) =>
  queue ? games.filter((game) => game.queue === queue) : games

/** Les habitudes se lisent en SoloQ, ou sur toutes les files si le compte n'y joue pas. */
export function usualOf(games: ProfileGame[]) {
  const counted = games.filter(({ remake }) => !remake)
  const solo = inQueue(counted, 'solo')
  return solo.length ? solo : counted
}

export interface Summary extends Score {
  games: number
  wins: number
  winrate: number
  /** Kills et assists pour une mort, sur toutes ces parties. */
  ratio: number
  /** Par minute. */
  cs: number
  damage: number
  /** Par partie, comme les kills, les morts et les assists. */
  vision: number
}

export function summaryOf(games: ProfileGame[]): Summary {
  const all = Math.max(1, games.length)
  const mean = (of: (game: ProfileGame) => number) => sum(games, of) / all
  const minutes = Math.max(1, sum(games, ({ duration }) => duration) / 60)
  const wins = games.filter(({ win }) => win).length
  return {
    games: games.length,
    wins,
    winrate: wins / all,
    kills: mean(({ kills }) => kills),
    deaths: mean(({ deaths }) => deaths),
    assists: mean(({ assists }) => assists),
    ratio: ratioOf({
      kills: sum(games, ({ kills }) => kills),
      deaths: sum(games, ({ deaths }) => deaths),
      assists: sum(games, ({ assists }) => assists),
    }),
    cs: sum(games, ({ cs }) => cs) / minutes,
    damage: sum(games, ({ damage }) => damage) / minutes,
    vision: mean(({ vision }) => vision),
  }
}

/** Un résumé par champion, par poste ou par adversaire, le plus fréquent d'abord. */
export function groupBy<K>(
  games: ProfileGame[],
  keyOf: (game: ProfileGame) => K | null,
) {
  const found = new Map<K, ProfileGame[]>()
  for (const game of games) {
    const key = keyOf(game)
    if (key !== null) {
      found.set(key, [...(found.get(key) ?? []), game])
    }
  }
  return [...found]
    .map(([key, list]) => ({ key, ...summaryOf(list) }))
    .sort((a, b) => b.games - a.games || b.wins - a.wins)
}

export const championsOf = (games: ProfileGame[]) =>
  groupBy(games, ({ championId }) => championId)

/** Les champions croisés à son poste, qu'il bat souvent ou qui le battent souvent. */
export function foesOf(games: ProfileGame[]) {
  const faced = groupBy(games, ({ foe }) => foe).filter(
    (one) => one.games >= FACED_FROM,
  )
  return {
    beaten: faced
      .filter(({ winrate }) => winrate > 0.5)
      .sort((a, b) => b.winrate - a.winrate || b.games - a.games),
    feared: faced
      .filter(({ winrate }) => winrate < 0.5)
      .sort((a, b) => a.winrate - b.winrate || b.games - a.games),
  }
}
