import { expect, openMenu, test } from '../../support.ts'

test('chaque page donne son titre à l’onglet', async ({ player }) => {
  const { page } = await player('Titre')
  await page.goto('/compte')
  await expect(page).toHaveTitle(/^Mon compte – /)
  await page.goto('/cette-page-n-existe-pas')
  await expect(page).not.toHaveTitle(/^Mon compte/)
  await expect(page).toHaveTitle(/ – (Nuzlol|Elorace)$/)
})

test('un champ refusé dit pourquoi et prend le curseur', async ({ player }) => {
  const { page } = await player('Vide')
  await page.goto('/compte')
  const name = page.getByRole('textbox', { name: 'Pseudo' })
  await name.fill(' ')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Il te faut un pseudo')).toBeVisible()
  await expect(name).toBeFocused()
})

test('une fenêtre bloque la page derrière et se ferme en cliquant à côté', async ({
  player,
}) => {
  const { page } = await player('Fenetre')
  await page.goto('/compte')
  await page.getByRole('button', { name: /^Retirer/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
  await page.mouse.click(5, 5)
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('le message d’erreur passe devant une fenêtre ouverte', async ({
  player,
}) => {
  const { page } = await player('Panne')
  await page.goto('/compte')
  await page.route('**/api/me', (route) =>
    route.request().method() === 'DELETE'
      ? route.fulfill({ status: 500, json: { error: 'interne' } })
      : route.continue(),
  )
  await page.getByRole('button', { name: 'Supprimer mon compte' }).click()
  await page.getByLabel('Écris SUPPRIMER').fill('SUPPRIMER')
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click()
  const message = page.getByText('Quelque chose a cassé')
  await expect(message).toBeVisible()
  expect(await message.evaluate((one) => one.matches(':popover-open'))).toBe(
    true,
  )
})

test('le menu du téléphone se ferme sur un lien de la même page', async ({
  visitor,
  isMobile,
}) => {
  test.skip(!isMobile, 'menu du téléphone')
  const page = await visitor()
  await page.goto('/')
  await openMenu(page, '', isMobile)
  const menu = page.getByRole('dialog')
  await menu.getByRole('link', { name: 'Accueil', exact: true }).click()
  await expect(menu).toBeHidden()
})

test('un mot long ne se coupe pas en deux dans un titre', async ({
  visitor,
}) => {
  const page = await visitor()
  await page.goto('/confidentialite')
  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toBeVisible()
  const lines = await title.evaluate(async (one) => {
    await document.fonts.ready
    return (
      one.clientHeight / Number.parseFloat(getComputedStyle(one).lineHeight)
    )
  })
  expect(Math.round(lines)).toBe(1)
})
