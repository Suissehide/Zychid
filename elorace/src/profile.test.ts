import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { ProfileGame } from './api'
import { championsOf, foesOf, summaryOf, usualOf } from './profile.ts'

const GAREN = 86
const DARIUS = 122
let next = 0
const game = (over: Partial<ProfileGame> = {}): ProfileGame => ({
  matchId: `M${++next}`,
  queue: 'solo',
  remake: false,
  duration: 1800,
  startedAt: 0,
  endedAt: 1_800_000,
  championId: GAREN,
  teamId: 100,
  role: 'TOP',
  win: true,
  kills: 6,
  deaths: 2,
  assists: 4,
  cs: 210,
  vision: 20,
  damage: 18_000,
  items: [0, 0, 0, 0, 0, 0],
  share: 0.5,
  foe: DARIUS,
  lp: null,
  seat: 0,
  ...over,
})

test('le KDA se compte sur le total, les CS et les dégâts par minute', () => {
  const all = summaryOf([
    game(),
    game({ win: false, kills: 0, deaths: 8, assists: 0, duration: 600 }),
  ])
  assert.equal(all.ratio, 1)
  assert.equal(all.kills, 3)
  assert.equal(all.winrate, 0.5)
  assert.equal(all.cs, 420 / 40)
  assert.equal(all.damage, 900)
})

test('une partie sans mort ne divise pas par zéro, ni un compte sans partie', () => {
  assert.equal(summaryOf([game({ deaths: 0 })]).ratio, 10)
  assert.equal(summaryOf([]).winrate, 0)
})

test('les habitudes se lisent en SoloQ, sinon partout, sans les remakes', () => {
  const solo = game()
  const flex = game({ queue: 'flex' })
  assert.deepEqual(usualOf([solo, flex, game({ remake: true })]), [solo])
  assert.deepEqual(usualOf([flex]), [flex])
})

test('le champion le plus joué passe devant', () => {
  const [first] = championsOf([game({ championId: DARIUS }), game(), game()])
  assert.equal(first?.key, GAREN)
  assert.equal(first?.games, 2)
})

test('un adversaire compte à partir de trois parties, et jamais à égalité', () => {
  const against = (foe: number, results: boolean[]) =>
    results.map((win) => game({ foe, win }))
  const { beaten, feared } = foesOf([
    ...against(1, [true, true, false]),
    ...against(2, [false, false, true]),
    ...against(3, [true, true]),
    ...against(4, [true, true, false, false]),
    game({ foe: null }),
  ])
  assert.deepEqual(
    beaten.map(({ key }) => key),
    [1],
  )
  assert.deepEqual(
    feared.map(({ key }) => key),
    [2],
  )
})
