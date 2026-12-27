import { expect, test, world } from '../../support.ts'
import { createChallenge, join, ranking, startNow } from './helpers.ts'

// Partout ailleurs, les tests coupent les animations.
test.use({ contextOptions: { reducedMotion: 'no-preference' } })
test.skip(({ isMobile }) => isMobile, 'le tableau de l’ordinateur')

const GAREN = 86
const gold = (leaguePoints: number) => ({
  tier: 'GOLD',
  division: 'IV',
  leaguePoints,
})

test('la fiche d’un joueur glisse sans gêner la suite', async ({ player }) => {
  const name = 'Double'
  const { page, ...me } = await player(name, {
    accounts: ['Premier#EUW', 'Second#EUW'].map(
      (id) => `${Date.now() % 100_000}${id}`,
    ),
    rank: gold(10),
  })
  const { id } = await createChallenge(page, 'Glissade', { allAccounts: true })
  await startNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  const panel = page.getByRole('dialog')
  const open = () =>
    ranking(page, false).first().getByRole('link', { name: me.name }).click()

  await open()
  await expect(panel).toBeInViewport({ ratio: 0.99 })
  // D'un compte à l'autre, c'est le même panneau, revenu en haut.
  const before = page.url()
  await panel.evaluate((one) => one.setAttribute('data-same', ''))
  await panel.getByRole('link', { name: 'Voir', exact: true }).click()
  await expect(page).not.toHaveURL(before)
  await expect(panel).toHaveAttribute('data-same', '')
  await expect(panel.getByRole('button', { name: 'Fermer' })).toBeFocused()
  expect(await panel.evaluate((one) => one.scrollTop)).toBe(0)

  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(new RegExp(`/defis/${id}$`))
  await expect(page.locator('dialog.panel')).toHaveCount(0)

  // Partir pendant la sortie ne ramène pas au défi.
  await open()
  await expect(panel).toBeInViewport({ ratio: 0.99 })
  await page.evaluate(() => {
    document.querySelector<HTMLDialogElement>('dialog.panel')?.close()
    document.querySelector<HTMLElement>('header nav a[href="/creer"]')?.click()
  })
  await expect(page.getByLabel('Nom du défi')).toBeVisible()
  await page.waitForTimeout(500)
  await expect(page).toHaveURL(/\/creer$/)
})

test('au classement, les lignes glissent vers leur nouvelle place', async ({
  player,
}) => {
  const first = await player('Devant', { rank: gold(50) })
  const second = await player('Derriere', { rank: gold(10) })
  const { page } = first
  const { id, link } = await createChallenge(page, 'Dépassement')
  await join(second.page, link)
  await startNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  const rows = ranking(page, false)
  await expect(rows.first()).toContainText(first.name)

  await world.play(second.riotId, { championId: GAREN, win: true })
  await world.rank(second.riotId, gold(90))
  await world.ageChallenge(id, 0)
  await page.reload()
  await expect(rows.first()).toContainText(first.name)
  // Les animations sont retenues dès leur départ, pour les compter sans course.
  await page.evaluate(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...input) {
      this.setAttribute('data-moved', '')
      return animate.apply(this, input)
    }
  })
  await page.getByRole('button', { name: 'Actualiser' }).click()
  await expect(rows.first()).toContainText(second.name)
  await expect(page.locator('tbody tr[data-moved]')).toHaveCount(2)
})
