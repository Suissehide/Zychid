import { HEROES } from '@zychid/ui/site/champions'

import type { Reading } from './api'
import type { Curved } from './components/curve'
import type { Line } from './components/ranking'

/** Le défi d'exemple de l'accueil. */
const DAY = 24 * 60 * 60 * 1000
export const FROM = new Date(2027, 0, 4).getTime()
export const TO = new Date(2027, 0, 31, 23, 59).getTime()
export const MAX_GAMES = 60

const { ahri, garen, jinx, yasuo, zyra } = HEROES

const line = (
  place: number,
  displayName: string,
  champion: number,
  move: number,
  streak: number,
  [tier, division, leaguePoints]: [string, string, number],
  gain: number,
  [wins, played]: [number, number],
  average: number,
): Line => ({
  id: displayName,
  userId: displayName,
  displayName,
  alias: null,
  teamId: null,
  account: null,
  avatarUrl: null,
  place,
  move,
  streak,
  rank: { at: TO, tier, division, leaguePoints },
  points: null,
  start: null,
  best: null,
  gain,
  wins,
  losses: played - wins,
  average,
  played,
  isFull: played === MAX_GAMES,
  champion,
  unit: null,
  mains: [],
  traits: [],
})

export const ME = 'Léo'
export const LINES = [
  line(1, 'Nyxelle', zyra, 0, 4, ['PLATINUM', 'IV', 35], 310, [29, 48], 3.9),
  line(2, ME, garen, 1, 1, ['GOLD', 'I', 72], 285, [28, 52], 4.4),
  line(3, 'Torvak', jinx, -1, -1, ['GOLD', 'II', 40], 260, [21, 39], 4.3),
  line(4, 'Kaelvyr', yasuo, 0, 1, ['GOLD', 'IV', 15], 95, [29, 60], 4.6),
  line(5, 'Soraline', ahri, 1, 2, ['SILVER', 'I', 60], 170, [17, 33], 4.4),
]

const DIVISIONS = ['IV', 'III', 'II', 'I']
const tierOf = (points: number) => {
  if (points >= 1600) {
    return 'PLATINUM'
  }
  return points >= 1200 ? 'GOLD' : 'SILVER'
}
/** Une même allure, ramenée entre le rang de départ et celui du tableau. */
const curve = (start: number, end: number, shape: number[]): Reading[] => {
  const first = shape[0] ?? 0
  const scale = (end - start) / ((shape.at(-1) ?? 1) - first)
  return shape.map((value, index) => {
    const points = Math.round(start + (value - first) * scale)
    return {
      at: FROM + index * DAY,
      tier: tierOf(points),
      division: DIVISIONS[Math.floor((points % 400) / 100)] ?? 'IV',
      leaguePoints: points % 100,
    }
  })
}

export const CURVES: Curved[] = [
  {
    id: 'Nyxelle',
    displayName: 'Nyxelle',
    alias: null,
    curve: curve(
      1325,
      1635,
      [
        1152, 1150, 1155, 1190, 1188, 1220, 1226, 1262, 1290, 1296, 1288, 1330,
        1336, 1340, 1335, 1376, 1415, 1450, 1490, 1478, 1485, 1512, 1550, 1572,
        1588, 1564,
      ],
    ),
  },
  {
    id: ME,
    displayName: ME,
    alias: null,
    curve: curve(
      1287,
      1572,
      [
        1125, 1163, 1184, 1165, 1209, 1209, 1226, 1288, 1252, 1237, 1278, 1298,
        1258, 1258, 1354, 1332, 1350, 1385, 1368, 1410, 1390, 1408, 1430, 1420,
        1436, 1480,
      ],
    ),
  },
  {
    id: 'Torvak',
    displayName: 'Torvak',
    alias: null,
    curve: curve(
      1280,
      1540,
      [
        1131, 1128, 1150, 1152, 1142, 1140, 1138, 1168, 1158, 1184, 1176, 1210,
        1250, 1284, 1305, 1300, 1322, 1320, 1315, 1312, 1310, 1318, 1335, 1385,
        1415, 1421,
      ],
    ),
  },
]
