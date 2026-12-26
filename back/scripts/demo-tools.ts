/** De quoi fabriquer des parties de démonstration, quel que soit le jeu. */
export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

export interface Span {
  from: number
  to: number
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
/** À partir de Maître, plus de divisions : les LP s'accumulent. */
const APEX = TIERS.length * 400
const apexOf = (leaguePoints: number) => {
  if (leaguePoints >= 1000) {
    return 'CHALLENGER'
  }
  return leaguePoints >= 500 ? 'GRANDMASTER' : 'MASTER'
}
export const rankOf = (points: number) =>
  points >= APEX
    ? {
        tier: apexOf(points - APEX),
        division: 'I',
        leaguePoints: points - APEX,
      }
    : {
        tier: TIERS[Math.floor(points / 400)] ?? 'IRON',
        division: DIVISIONS[Math.floor((points % 400) / 100)] ?? 'IV',
        leaguePoints: points % 100,
      }

/** Tirage toujours identique d'un lancement à l'autre. */
export const createDraw = (seed: number) => {
  let state = seed
  return () => {
    state = (state * 48_271) % 2_147_483_647
    return state / 2_147_483_647
  }
}

/** Victoires et défaites mélangées, avec la série voulue à la fin. */
export function resultsOf(
  { wins, losses, streak }: { wins: number; losses: number; streak: number },
  draw: () => number,
) {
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

/** Le moment d'une partie : réparties sur les jours, à la suite dans une même soirée. */
export function momentOf(
  hour: number,
  index: number,
  count: number,
  { from, to }: Span,
  draw: () => number,
) {
  // Aujourd'hui compte dès 2 h du matin, mais pas l'heure en trop d'un changement d'heure.
  const days = Math.max(1, Math.ceil((to - from) / DAY - 0.08))
  const day = Math.floor((index * days) / count)
  const first = Math.ceil((day * count) / days)
  const at = new Date(from)
  // Pas en heures : un jour de changement d'heure n'en fait pas 24.
  at.setDate(at.getDate() + day)
  at.setHours(hour, Math.floor(draw() * 9), 0, 0)
  const minutes = 22 + Math.floor(draw() * 16)
  const endedAt = Math.min(
    at.getTime() + (index - first) * 48 * MINUTE + minutes * MINUTE,
    to - (count - index) * 45 * MINUTE,
  )
  return { minutes, endedAt }
}
