import {
  champion,
  expect,
  expectFits,
  others,
  test,
  world,
} from '../../support.ts'
import { playGame, starters, startRun } from './helpers.ts'

test('le rappel avant la partie suit l’équipe', async ({ player }) => {
  const { page, riotId } = await player('Rappel')
  const id = await startRun(page, 'Mon rappel')
  const [first, second] = await starters(page, id)
  await page.getByRole('link', { name: 'Avant la partie' }).click()
  const run = page.getByRole('region', { name: 'Mon rappel' })
  await expect(run.getByRole('heading', { name: 'Disponibles' })).toBeVisible()
  await expect(run.getByRole('listitem')).toHaveCount(5)

  // Cinq victoires de suite : le premier est verrouillé, les autres s'impatientent.
  for (let game = 0; game < 5; game++) {
    await world.roulette(id, false)
    await playGame(page, riotId, id, { championId: first, win: true })
  }
  await page.goto('/avant')
  await expect(
    run.getByRole('heading', { name: 'À ne pas jouer' }),
  ).toBeVisible()
  await expect(run.getByText('Encore 2 parties')).toBeVisible()

  for (let game = 0; game < 2; game++) {
    await world.roulette(id, false)
    await playGame(page, riotId, id, { championId: second, win: true })
  }
  await page.goto('/avant')
  await expect(run.getByRole('heading', { name: 'À jouer vite' })).toBeVisible()
  await expect(run.getByText('Part dans 3 parties')).toHaveCount(3)
  await expectFits(page, '/avant')
})

test('le bilan réunit les runs et mène au record', async ({ player }) => {
  const { page, riotId } = await player('Bilan')
  await page.goto('/bilan')
  await expect(page.getByText('Rien à compter')).toBeVisible()

  const id = await startRun(page, 'Run du record')
  const [first, second] = await starters(page, id)
  await playGame(page, riotId, id, {
    championId: first,
    win: true,
    kills: others([]).slice(0, 3),
  })
  await world.roulette(id, false)
  await playGame(page, riotId, id, { championId: second, win: false })

  await page.goto('/bilan')
  await expect(page.getByText('1 V, 1 D', { exact: true })).toBeVisible()
  await expect(page.getByText('1 mort, 0 parti')).toBeVisible()
  await expect(
    page.getByText(champion(second)).filter({ visible: true }).first(),
  ).toBeVisible()
  await expectFits(page, '/bilan')
  await page.getByRole('link', { name: /Kills en une partie\s*3/ }).click()
  await expect(
    page.getByRole('heading', { name: 'Run du record', level: 1 }),
  ).toBeVisible()
})
