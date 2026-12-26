import { find, PLANS } from '../../../scripts/demo-nuzlol'
import { createDraw, momentOf } from '../../../scripts/demo-tools'

const zone = process.env.TZ
beforeAll(() => {
  process.env.TZ = 'Europe/Paris'
})
afterAll(() => {
  if (zone === undefined) {
    delete process.env.TZ
  } else {
    process.env.TZ = zone
  }
})

test('les parties de démonstration se suivent, même au changement d’heure', () => {
  // Le 25 octobre 2026 dure 25 heures.
  const span = {
    from: new Date(2026, 9, 13).getTime(),
    to: new Date(2026, 10, 9).getTime(),
  }
  const draw = createDraw(1)
  const days = Array.from({ length: 27 }, (_, index) =>
    new Date(momentOf(21, index, 27, span, draw).endedAt).toDateString(),
  )
  expect(new Set(days).size).toBe(27)
})

test('chaque run de démonstration atteint l’état voulu', () => {
  const champions = Array.from({ length: 170 }, (_, index) => index + 1)
  for (const plan of PLANS) {
    expect(find(plan, champions).state.games).toBe(plan.games)
  }
})
