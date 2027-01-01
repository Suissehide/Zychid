import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Game, Run } from './api'
import { routeOf } from './route.ts'

const game = (number: number | null, over: Partial<Game> = {}) =>
  ({
    matchId: `G${number}`,
    number,
    championId: 1,
    win: true,
    remake: number === null,
    kills: 9,
    deaths: 2,
    assists: 7,
    events: [],
    ...over,
  }) as unknown as Game

/** L'historique arrive de la plus récente à la plus ancienne. */
const run = (games: Game[], endedAt: string | null = null) =>
  ({
    starters: [1, 2, 3],
    fallen: [],
    endedAt,
    history: [...games].reverse(),
  }) as unknown as Run

test('une étape par partie, de la première à la dernière, sans les remakes', () => {
  const { steps } = routeOf(run([game(1), game(null), game(2)]))
  assert.deepEqual(
    steps.map(({ game }) => game.number),
    [1, 2],
  )
})

test('les vivants suivent captures, morts et départs', () => {
  const { steps } = routeOf(
    run([
      game(1, { events: [{ type: 'captured', championId: 8 }] }),
      game(2, {
        events: [
          { type: 'left', championId: 2 },
          { type: 'died', championId: 1 },
        ],
      }),
    ]),
  )
  assert.deepEqual(
    steps.map(({ alive }) => alive),
    [
      [1, 2, 3, 8],
      [3, 8],
    ],
  )
})

test('la prochaine partie attend au bout, sauf si le run est fini', () => {
  assert.equal(routeOf(run([])).last, 0)
  assert.equal(routeOf(run([game(1), game(2)])).last, 2)
  assert.equal(routeOf(run([game(1), game(2)], '2026-12-26')).last, 1)
})

test('un lien tombé avant la première partie ne compte plus parmi les vivants', () => {
  const { steps } = routeOf({
    ...run([game(1)]),
    fallen: [{ championId: 2, game: 0 }],
  } as unknown as Run)
  assert.deepEqual(steps[0]?.alive, [1, 3])
})
