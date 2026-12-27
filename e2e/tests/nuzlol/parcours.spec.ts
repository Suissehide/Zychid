import { champion, expect, test, world } from '../../support.ts'
import { playGame, starters, startRun } from './helpers.ts'

test('le parcours suit le run, partie par partie', async ({
  player,
  isMobile,
}) => {
  const { page, riotId } = await player('Route')
  const id = await startRun(page, 'Sur la route')
  await page.getByRole('link', { name: 'Parcours' }).click()
  await expect(page.getByRole('heading', { name: 'Partie 1' })).toBeVisible()
  await expect(page.getByText('À jouer').first()).toBeVisible()
  const before = page.getByRole('button', { name: 'Partie d’avant' })
  const after = page.getByRole('button', { name: 'Partie d’après' })
  await expect(before).toBeDisabled()
  await expect(after).toBeDisabled()

  const [first, second] = await starters(page, id)
  await world.play(riotId, { championId: first, win: true })
  await world.readRun(id)
  await world.roulette(id, false)
  await playGame(page, riotId, id, { championId: second, win: false })
  await page.getByRole('link', { name: 'Parcours' }).click()

  const route = page.getByRole('region', { name: 'Parcours' })
  await expect(route.getByRole('heading', { name: 'Partie 2' })).toBeVisible()
  await expect(route.getByText(`Mort de ${champion(second)}`)).toBeVisible()
  await expect(route.getByText('4 en vie après ça')).toBeVisible()

  await before.click()
  await expect(route.getByRole('heading', { name: 'Partie 1' })).toBeVisible()
  await expect(route.getByText('5 en vie après ça')).toBeVisible()
  await expect(before).toBeDisabled()

  await after.click()
  await after.click()
  await expect(route.getByRole('heading', { name: 'Partie 3' })).toBeVisible()
  await expect(route.getByText('Joue-la et il se lève.')).toBeVisible()
  await expect(after).toBeDisabled()

  // Les titres défilent : la page les note, le test pourrait en manquer un.
  const seen = await route.evaluateHandle((section) => {
    const titles = new Set<string>()
    new MutationObserver(() => {
      for (const { textContent } of section.querySelectorAll('h2, h3')) {
        titles.add(textContent ?? '')
      }
    }).observe(section, { subtree: true, childList: true, characterData: true })
    return titles
  })
  await route.getByRole('button', { name: 'Rejouer le run' }).click()
  await expect
    .poll(() => seen.evaluate((titles) => [...titles]))
    .toEqual(['Partie 1', 'Partie 2', 'Partie 3'])

  if (!isMobile) {
    await route
      .getByRole('button', { name: `Partie 1, ${champion(first)}, Victoire` })
      .click()
    await expect(route.getByRole('heading', { name: 'Partie 1' })).toBeVisible()
    // Trois étapes ne s'étirent pas sur toute la largeur.
    const strip = await route.getByRole('list').last().boundingBox()
    expect(strip?.width).toBeLessThan(320)
  }
})

test('un run fini s’arrête à sa dernière partie', async ({
  player,
  visitor,
}) => {
  const { page, riotId } = await player('Fini')
  const id = await startRun(page, 'Terminus')
  for (const championId of await starters(page, id)) {
    await world.play(riotId, { championId, win: false })
    await world.readRun(id)
    await world.roulette(id, false).catch(() => undefined)
  }
  // Lisible sans compte, comme le reste d'un run public.
  const guest = await visitor()
  await guest.goto(`/runs/${id}?onglet=parcours`)
  await expect(guest.getByRole('heading', { name: 'Partie 5' })).toBeVisible()
  await expect(guest.getByText('0 en vie après ça')).toBeVisible()
  await expect(
    guest.getByRole('button', { name: 'Partie d’après' }),
  ).toBeDisabled()
})

test('le décor 3D apparaît une fois dessiné', async ({ player, isMobile }) => {
  test.skip(isMobile, 'Le même décor, long à dessiner sans carte graphique.')
  test.slow()
  const { page } = await player('Décor')
  const id = await startRun(page, 'En trois dimensions')
  await page.goto(`/runs/${id}?onglet=parcours`)
  await expect(page.getByRole('heading', { name: 'Partie 1' })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCSS('opacity', '1', {
    timeout: 90_000,
  })
})
