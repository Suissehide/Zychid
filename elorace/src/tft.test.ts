import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Racer, TftGame } from './api'
import { dailyLp } from './challenge.ts'
import {
  compareTft,
  eighthOf,
  keyOf,
  newSetAt,
  readable,
  spread,
  tables,
  traitsOf,
  unitsOf,
} from './tft.ts'

const DAY = 86_400_000
const START = new Date(2027, 0, 4, 20).getTime()
let next = 0
const game = (placement: number, over: Partial<TftGame> = {}): TftGame => ({
  matchId: `T${++next}`,
  placement,
  win: placement <= 4,
  set: 19,
  level: 8,
  duration: 2100,
  startedAt: START,
  endedAt: START + 2_100_000,
  lp: 10,
  traits: [{ id: 'TFT19_Bastion', units: 6 }],
  units: [{ id: 'TFT19_Garen', stars: 3 }],
  ...over,
})
const racer = (id: string, games: TftGame[], gain = 0): Racer<TftGame> => {
  const wins = games.filter(({ win }) => win).length
  return {
    id,
    userId: id,
    displayName: id,
    alias: null,
    teamId: null,
    account: null,
    avatarUrl: null,
    place: 1,
    move: 0,
    rank: null,
    points: null,
    start: null,
    best: null,
    gain,
    wins,
    losses: games.length - wins,
    average:
      games.reduce((sum, { placement }) => sum + placement, 0) / games.length,
    streak: 0,
    isFull: false,
    champion: null,
    unit: null,
    live: null,
    games,
    curve: [],
  }
}

test('la répartition compte chaque place', () => {
  assert.deepEqual(
    spread([game(1), game(1), game(8), game(4)]),
    [2, 0, 0, 1, 0, 0, 0, 1],
  )
})

test('les traits comptent le principal, les unités toutes celles posées', () => {
  const games = [
    game(2, {
      traits: [
        { id: 'A', units: 6 },
        { id: 'B', units: 2 },
      ],
      units: [
        { id: 'X', stars: 2 },
        { id: 'X', stars: 1 },
        { id: 'Y', stars: 1 },
      ],
    }),
    game(5, {
      traits: [{ id: 'A', units: 4 }],
      units: [{ id: 'X', stars: 1 }],
    }),
    game(8, { traits: [], units: [] }),
  ]
  assert.deepEqual(traitsOf(games), [{ id: 'A', games: 2, average: 3.5 }])
  assert.deepEqual(unitsOf(games), [
    { id: 'X', games: 2, average: 3.5 },
    { id: 'Y', games: 1, average: 2 },
  ])
})

test('au face-à-face, la plus petite place moyenne gagne', () => {
  const mira = racer('mira', [game(1), game(3)], 40)
  const leo = racer('leo', [game(2), game(6), game(7)], 30)
  const { rows, score } = compareTft(mira, leo)
  const better = (key: string) => rows.find((row) => row.key === key)?.better
  assert.equal(better('average'), 0)
  assert.equal(better('firsts'), 0)
  assert.equal(better('tilt'), 0)
  assert.equal(better('games'), null)
  assert.deepEqual(score, [6, 0])
})

test('une même table montre les deux places', () => {
  const mira = racer('mira', [game(3, { matchId: 'A' }), game(1)])
  const leo = racer('leo', [game(5, { matchId: 'A' })])
  assert.deepEqual(
    tables(mira, leo).map(([one, two]) => [one.placement, two.placement]),
    [[3, 5]],
  )
})

test('le huitième, à partir de deux fois', () => {
  const players = [racer('tom', [game(8), game(8)]), racer('leo', [game(8)])]
  assert.equal(eighthOf(players)?.player.id, 'tom')
  assert.equal(eighthOf(players.slice(1)), undefined)
})

test('un nouveau set se voit à sa première partie, et ne coûte pas de LP', () => {
  const at = START + 3 * DAY
  const old = racer('leo', [game(1)])
  assert.equal(newSetAt([old]), undefined)
  assert.equal(newSetAt([]), undefined)
  const both = racer('mira', [game(1), game(2, { set: 20, startedAt: at })])
  assert.equal(newSetAt([old, both]), at)
  const read = (day: number, tier: string) => ({
    at: START + day * DAY,
    tier,
    division: 'I',
    leaguePoints: 0,
  })
  const curve = [read(0, 'GOLD'), read(3, 'BRONZE'), read(4, 'SILVER')]
  assert.deepEqual(
    dailyLp({ curve }, START, START + 4 * DAY, at).map(({ lp }) => lp),
    [0, 0, 0, 0, 400],
  )
})

test('une pièce se retrouve malgré ses deux écritures', () => {
  assert.equal(keyOf('TFT19_Arcanist'), keyOf('DA_Arcanist19'))
  assert.equal(keyOf('TFT19_Ahri'), keyOf('DA_19_Ahri'))
  assert.equal(keyOf('TFT19_Akali_TrueDamage'), keyOf('DA_Akali_TrueDamage19'))
  assert.equal(readable('TFT13_KogMaw'), 'Kog Maw')
})
