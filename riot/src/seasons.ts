/**
 * Débuts des saisons classées de LoL : l'API de Riot ne les donne pas.
 * À compléter chaque année, quand Riot annonce la date.
 * 2027 : les notes du patch 26.24 ferment la saison 2026 le 6 janvier à 23 h 59, heure de chaque serveur.
 */
const SEASONS = ['2026-01-08', '2027-01-07'].map((day) => new Date(day))

export const seasonStart = (now = new Date()) =>
  SEASONS.findLast((start) => start <= now) ?? new Date(0)
