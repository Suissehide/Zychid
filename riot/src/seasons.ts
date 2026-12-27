/**
 * Débuts des saisons classées de LoL : l'API de Riot ne les donne pas.
 * À compléter chaque année, quand Riot annonce la date.
 */
const SEASONS = ['2026-01-08', '2027-01-06'].map((day) => new Date(day))

export const seasonStart = (now = new Date()) =>
  SEASONS.findLast((start) => start <= now) ?? new Date(0)
