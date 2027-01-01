import type { Game, Run } from './api'

export interface Step {
  game: Game
  /** Champions en vie après la partie, dans l'ordre d'arrivée. */
  alive: number[]
}

/** Le run en étapes, de la première partie à celle qui reste à jouer. */
export function routeOf(run: Run) {
  // Un lien tombé avant la première partie ne figure dans aucune.
  const early = run.fallen.filter((one) => one.game === 0)
  let alive = run.starters.filter((id) =>
    early.every((one) => one.championId !== id),
  )
  const steps: Step[] = run.history
    .filter((game) => !game.remake)
    .reverse()
    .map((game) => {
      for (const { type, championId } of game.events) {
        if (type === 'captured' && championId) {
          alive = [...alive, championId]
        } else if (type === 'died' || type === 'left' || type === 'linked') {
          alive = alive.filter((id) => id !== championId)
        }
      }
      return { game, alive }
    })
  return { steps, last: run.endedAt ? steps.length - 1 : steps.length }
}
