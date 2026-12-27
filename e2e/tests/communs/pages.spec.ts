import { expect, expectFits, test, wide } from '../../support.ts'

test('accueil, textes et page perdue, en français et en anglais', async ({
  visitor,
}) => {
  const page = await visitor()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const footer = page.getByRole('contentinfo')
  await footer.getByRole('link', { name: 'CGU' }).click()
  await expect(page).toHaveURL('/cgu')
  await footer.getByRole('link', { name: 'Confidentialité' }).click()
  await expect(page).toHaveURL('/confidentialite')
  await footer.getByRole('link', { name: 'Mentions légales' }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Mentions légales' }),
  ).toBeVisible()
  await expect(
    footer.getByRole('link', { name: /^Notre autre site (Nuzlol|Elorace)$/ }),
  ).toBeVisible()
  await footer.getByLabel('Langue').selectOption('English')
  await expect(footer.getByRole('link', { name: 'Terms' })).toBeVisible()
  await page.reload()
  await expect(footer.getByRole('link', { name: 'Terms' })).toBeVisible()
  await page.goto('/nulle-part')
  await page.getByRole('link', { name: 'Back home' }).click()
  await expect(page).toHaveURL('/')
})

test('aucune page ne déborde en largeur, même avec un pseudo très large', async ({
  visitor,
  player,
}) => {
  const guest = await visitor()
  const { page } = await player('Large')
  await page.goto('/compte')
  await page.getByLabel('Pseudo').fill(wide(16))
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Profil enregistré')).toBeVisible()
  const checks = [
    ...[
      '/',
      '/connexion',
      '/inscription',
      '/mot-de-passe',
      '/cgu',
      '/mentions',
    ].map((path) => [guest, path] as const),
    ...['/', '/compte', '/lier'].map((path) => [page, path] as const),
  ]
  for (const [one, path] of checks) {
    await expectFits(one, path)
  }
})

test('le menu mène à l’accueil, change la langue et réagit au survol', async ({
  player,
  isMobile,
}) => {
  const { page } = await player('Menu')
  await page.goto('/compte')
  const open = async (name: string) => {
    await page.getByRole('banner').getByRole('button', { name }).click()
    return isMobile ? page.getByRole('dialog') : page.getByRole('menu').first()
  }
  const account = isMobile ? 'Ouvrir le menu' : 'Menu'
  const menu = await open(account)
  // Un téléphone n'a pas de survol.
  for (const name of isMobile
    ? []
    : ['Mon compte', 'Langue', 'Se déconnecter']) {
    const entry = menu.getByRole('menuitem').filter({ hasText: name })
    await entry.hover()
    await expect(entry).toHaveCSS('background-color', 'rgb(58, 49, 86)')
    await expect(entry).toHaveCSS('cursor', 'pointer')
  }
  if (isMobile) {
    await menu.getByLabel('Langue').selectOption('English')
  } else {
    await menu.getByRole('menuitem', { name: /Langue/ }).click()
    await page.getByRole('menuitemradio', { name: 'English' }).click()
    await page.keyboard.press('Escape')
  }
  const nav = isMobile ? menu : page.getByRole('banner')
  const home = nav.getByRole('link', { name: 'Home', exact: true })
  await expect(home).not.toHaveAttribute('aria-current', 'page')
  await home.click()
  await expect(page).toHaveURL('/')
  if (!isMobile) {
    await expect(home).toHaveAttribute('aria-current', 'page')
  }
})

test('un visiteur commence depuis l’en-tête, puis se connecte', async ({
  visitor,
  isMobile,
}) => {
  test.skip(isMobile, 'Sur téléphone, le bouton est dans la page.')
  const page = await visitor()
  await page.goto('/')
  await page
    .getByRole('banner')
    .getByRole('link', { name: /Commencer un run|Créer un défi/ })
    .click()
  await expect(page).toHaveURL(/\/connexion\?retour=%2F(commencer|creer)/)
})
