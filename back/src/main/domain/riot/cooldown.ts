/** Attente entre deux lectures demandées : la fenêtre sur laquelle Riot compte nos appels. */
const COOLDOWN_MS = 2 * 60 * 1000

/**
 * Filtre à poser sur l'écriture qui réserve la lecture : de deux clics au même
 * instant, la base n'en laisse passer qu'un, et le délai survit à un redémarrage.
 */
export const isReadable = (now: Date) => [
  { triedAt: null },
  { triedAt: { lte: new Date(now.getTime() - COOLDOWN_MS) } },
]

/** Quand le joueur pourra redemander une lecture ; vide s'il le peut déjà. */
export const nextReadAt = (triedAt: Date | null) => {
  const next = (triedAt?.getTime() ?? 0) + COOLDOWN_MS
  return next > Date.now() ? new Date(next).toISOString() : null
}
