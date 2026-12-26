import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Game, Run } from './api'
import { hourSlot, runStats } from './stats.ts'

const game = (number: number, over: Partial<Game> = {}): Game => ({
  matchId: `G${number}`,
  number,
  championId: 1,
  win: true,
  remake: false,
  kills: 2,
  deaths: 1,
  assists: 4,
  cs: 60,
  killedBy: [9],
  team: [1, 2, 3, 4, 5],
  duration: 600,
  endedAt: new Date(2026, 11, 20, 20, 0).toISOString(),
  events: [],
  roulette: null,
  ...over,
})

/** L'historique arrive de la plus récente à la plus ancienne. */
const run = (games: Game[], over: Partial<Run> = {}) =>
  ({
    name: 'Noël',
    starters: [1, 2, 3, 4, 5],
    fallen: [],
    wins: games.filter((one) => one.win).length,
    past: [],
    history: [...games].reverse(),
    ...over,
  }) as unknown as Run

test('rien à montrer sans partie, remake compris', () => {
  assert.equal(runStats(run([])), null)
  assert.equal(runStats(run([game(1, { remake: true, number: null })])), null)
})

test('totaux, KDA et séries', () => {
  const stats = runStats(
    run([game(1), game(2), game(3, { win: false, deaths: 5 }), game(4)]),
  )
  assert.equal(stats?.winrate, 0.75)
  assert.equal(stats?.kda, 24 / 8)
  assert.deepEqual([stats?.streak, stats?.bestStreak], [1, 2])
  assert.equal(stats?.csPerMinute, 6)
})

test('un KDA sans mort ne divise pas par zéro', () => {
  assert.equal(runStats(run([game(1, { deaths: 0 })]))?.kda, 6)
})

test('une roulette est gagnée si quelqu’un était dedans', () => {
  const roulette = (count: number) => ({
    candidates: Array.from({ length: count }, (_, i) => ({
      championId: 20 + i,
      kills: 1,
    })),
    winner: null,
    isSpun: false,
  })
  const stats = runStats(
    run([
      game(1, { roulette: roulette(2) }),
      game(2, { roulette: roulette(0), win: false, championId: 3 }),
      game(3),
    ]),
  )
  assert.deepEqual(stats?.roulettes, { won: 1, total: 2, missedBy: 3 })
})

test('champions triés par winrate, puis par parties', () => {
  const stats = runStats(
    run([
      game(1, { championId: 1, win: false }),
      game(2, { championId: 2 }),
      game(3, { championId: 3 }),
      game(4, { championId: 3 }),
    ]),
  )
  assert.deepEqual(
    stats?.champions.map((one) => one.championId),
    [3, 2, 1],
  )
})

test('le boulet est resté le plus longtemps dans l’équipe sans jouer', () => {
  const stats = runStats(
    run([
      game(1, { team: [1, 2, 3] }),
      game(2, { team: [1, 2, 3] }),
      game(3, { team: [1, 2] }),
    ]),
  )
  assert.deepEqual(stats?.dud, { championId: 2, games: 3 })
})

test('le nombre de vivants suit captures, morts et départs', () => {
  const stats = runStats(
    run([
      game(1, { events: [{ type: 'captured', championId: 8 }] }),
      game(2, {
        events: [
          { type: 'left', championId: 2 },
          { type: 'died', championId: 1 },
          { type: 'locked', championId: 3 },
        ],
      }),
    ]),
  )
  assert.deepEqual(
    stats?.alive.map((point) => point.count),
    [5, 6, 4],
  )
})

test('minuit compte comme une fin de soirée', () => {
  assert.deepEqual(
    [14, 20, 21, 22, 23, 0, 5, 6].map(hourSlot),
    [0, 0, 1, 1, 2, 2, 2, 0],
  )
})

test('victoires manquantes pour battre le record', () => {
  const past = [
    { id: 'a', name: 'Été', wins: 19, endedAt: '2026-08-30' },
    { id: 'b', name: 'Bof', wins: 1, endedAt: '2026-08-01' },
  ]
  const stats = runStats(run([game(1)], { past, wins: 12 }))
  assert.deepEqual(stats?.toBeat, { name: 'Été', wins: 8 })
  assert.equal(runStats(run([game(1)], { past, wins: 20 }))?.toBeat, null)
})
