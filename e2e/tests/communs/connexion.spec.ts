import {
  authorize,
  expect,
  menuItem,
  openMenu,
  test,
  unique,
  world,
} from '../../support.ts'

test('un nouveau joueur a besoin d’un code, puis se déconnecte et revient', async ({
  visitor,
  isMobile,
}) => {
  const page = await visitor()
  const name = unique('Nina')
  await page.goto('/')
  await page.getByRole('link', { name: 'Se connecter' }).first().click()
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(page, name)
  await expect(page).toHaveURL(/\/inscription\?/)
  await expect(page.getByText('Tu n’as pas encore de compte ici')).toBeVisible()

  await page.getByLabel('Code d’invitation').fill(await world.invite())
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(page, name)
  await expect(page).toHaveURL('/')
  await openMenu(page, name, isMobile)
  await menuItem(page, 'Se déconnecter', isMobile).click()
  await expect(
    page.getByRole('link', { name: 'Se connecter' }).first(),
  ).toBeVisible()

  // Déjà inscrit : plus besoin de code.
  await page.goto('/connexion')
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(page, name)
  await expect(page).toHaveURL('/')
  await openMenu(page, name, isMobile)
  await expect(menuItem(page, 'Mon compte', isMobile)).toBeVisible()
})

test('un code ne sert qu’une fois', async ({ visitor }) => {
  const code = await world.invite()
  for (const isFree of [true, false]) {
    const page = await visitor()
    await page.goto('/inscription')
    await page.getByLabel('Code d’invitation').fill(code)
    await page.getByRole('link', { name: 'Continuer avec Google' }).click()
    await authorize(page, unique('Code'))
    if (isFree) {
      await expect(page).toHaveURL('/')
    } else {
      await expect(page.getByText('Code faux ou expiré')).toBeVisible()
    }
  }
})

test('refuser chez Discord, ou tomber sur une panne, se dit clairement', async ({
  visitor,
}) => {
  const page = await visitor()
  await page.goto('/connexion')
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await page.getByRole('link', { name: 'Refuser' }).click()
  await expect(page.getByText('Connexion annulée')).toBeVisible()
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(page, 'panne')
  await expect(page.getByText('La connexion n’a pas répondu')).toBeVisible()
})

test('une page réservée ramène au même endroit après la connexion', async ({
  visitor,
  player,
}) => {
  const { name } = await player('Retour')
  for (const path of ['/compte', '/lier?retour=%2Fcompte']) {
    const page = await visitor()
    await page.goto(path)
    await expect(page).toHaveURL(/\/connexion\?/)
    await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
    await authorize(page, name)
    await expect(page).toHaveURL(path)
  }
})

test('le code se demande à l’inscription seulement, avant de partir chez Discord', async ({
  visitor,
}) => {
  const page = await visitor()
  await page.goto('/connexion?retour=/compte')
  await expect(page.getByLabel('E-mail')).toBeVisible()
  await expect(page.getByLabel('Code d’invitation')).toHaveCount(0)
  await page.getByRole('link', { name: 'Pas encore de compte ?' }).click()
  await expect(page).toHaveURL(/\/inscription\?retour=/)
  await expect(page).toHaveTitle(/^Crée ton compte – /)
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await expect(page.getByText('Il te faut un code')).toBeVisible()
  await expect(page.getByLabel('Code d’invitation')).toBeFocused()

  // Un lien d'invitation remplace le code, sauf s'il est refusé.
  await page.goto('/inscription?invitation=lien-mort')
  await expect(page.getByText('Tu es invité')).toBeVisible()
  await expect(page.getByLabel('Code d’invitation')).toHaveCount(0)
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(page, unique('Mort'))
  await expect(page.getByText('Code faux ou expiré')).toBeVisible()
})
