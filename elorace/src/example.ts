import { HEROES } from '@zychid/ui/site/champions'

import type { Reading } from './api'
import type { Curved } from './components/curve'
import type { Line } from './components/ranking'

/** Le défi d'exemple de l'accueil. */
const DAY = 24 * 60 * 60 * 1000
export const FROM = new Date(2027, 0, 4).getTime()
export const TO = new Date(2027, 0, 31, 23, 59).getTime()
export const MAX_GAMES = 100

const {
  ahri,
  ashe,
  garen,
  jinx,
  leona,
  lux,
  morgana,
  sona,
  thresh,
  yasuo,
  zyra,
} = HEROES

const line = (
  place: number,
  displayName: string,
  mains: number[],
  move: number,
  streak: number,
  [tier, division, leaguePoints]: [string, string, number],
  gain: number,
  [wins, losses]: [number, number],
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
  losses,
  average: null,
  played: wins + losses,
  isFull: wins + losses === MAX_GAMES,
  champion: mains[0] ?? null,
  unit: null,
  live: null,
  mains,
  traits: [],
})

export const ME = 'Zelkyn'
export const LINES = [
  line(
    1,
    'Nyxelle',
    [zyra, lux, morgana],
    0,
    4,
    ['GOLD', 'I', 64],
    412,
    [31, 22],
  ),
  line(2, ME, [garen, yasuo, ahri], 1, 1, ['GOLD', 'II', 80], 355, [40, 35]),
  line(
    3,
    'Torvak',
    [jinx, ashe, lux],
    -1,
    -1,
    ['GOLD', 'II', 21],
    290,
    [28, 24],
  ),
  line(
    4,
    'Kaelvyr',
    [lux, thresh, leona],
    0,
    1,
    ['SILVER', 'I', 75],
    240,
    [50, 50],
  ),
  line(
    5,
    'Soraline',
    [ahri, lux, sona],
    1,
    2,
    ['SILVER', 'II', 40],
    185,
    [22, 19],
  ),
]

const DIVISIONS = ['IV', 'III', 'II', 'I']
const tierOf = (points: number) => {
  if (points >= 1600) {
    return 'PLATINUM'
  }
  return points >= 1200 ? 'GOLD' : 'SILVER'
}
const curve = (all: number[]): Reading[] =>
  all.map((points, index) => ({
    at: FROM + index * DAY,
    tier: tierOf(points),
    division: DIVISIONS[Math.floor((points % 400) / 100)] ?? 'IV',
    leaguePoints: points % 100,
  }))

export const CURVES: Curved[] = [
  {
    id: 'Nyxelle',
    displayName: 'Nyxelle',
    alias: null,
    curve: curve([
      1152, 1150, 1155, 1190, 1188, 1220, 1226, 1262, 1290, 1296, 1288, 1330,
      1336, 1340, 1335, 1376, 1415, 1450, 1490, 1478, 1485, 1512, 1550, 1572,
      1588, 1564,
    ]),
  },
  {
    id: ME,
    displayName: ME,
    alias: null,
    curve: curve([
      1125, 1163, 1184, 1165, 1209, 1209, 1226, 1288, 1252, 1237, 1278, 1298,
      1258, 1258, 1354, 1332, 1350, 1385, 1368, 1410, 1390, 1408, 1430, 1420,
      1436, 1480,
    ]),
  },
  {
    id: 'Torvak',
    displayName: 'Torvak',
    alias: null,
    curve: curve([
      1131, 1128, 1150, 1152, 1142, 1140, 1138, 1168, 1158, 1184, 1176, 1210,
      1250, 1284, 1305, 1300, 1322, 1320, 1315, 1312, 1310, 1318, 1335, 1385,
      1415, 1421,
    ]),
  },
]
