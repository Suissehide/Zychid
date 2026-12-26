import type { Game, Run } from './api'

export interface Step {
  game: Game
  /** Champions en vie après la partie, dans l'ordre d'arrivée. */
  alive: number[]
}

/** Le run en étapes, de la première partie à celle qui reste à jouer. */
export function routeOf(run: Run) {
  let alive = run.starters
  const steps: Step[] = run.history
    .filter((game) => !game.remake)
    .reverse()
    .map((game) => {
      for (const { type, championId } of game.events) {
        if (type === 'captured' && championId) {
          alive = [...alive, championId]
        } else if (type === 'died' || type === 'left') {
          alive = alive.filter((id) => id !== championId)
        }
      }
      return { game, alive }
    })
  return { steps, last: run.endedAt ? steps.length - 1 : steps.length }
}
