import type { Page } from '@playwright/test'

import {
  expect,
  linkAccount,
  menuItem,
  openMenu,
  test,
  unique,
  world,
} from '../../support.ts'

const PASSWORD = 'zyra-au-support'
const NEW_PASSWORD = 'un-tout-autre-secret'
const emailOf = (name: string) => `${name.toLowerCase()}@exemple.fr`

const signIn = async (page: Page, email: string, password: string) => {
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(password)
  await page
    .getByRole('main')
    .getByRole('button', { name: 'Se connecter' })
    .click()
}

test('s’inscrire par e-mail avec tous les faux pas, puis revenir', async ({
  visitor,
  isMobile,
}) => {
  const page = await visitor()
  const name = unique('Mail')
  const email = emailOf(name)
  await page.goto('/connexion?retour=/lier')
  await page.getByRole('link', { name: 'Pas encore de compte ?' }).click()
  const send = page.getByRole('button', { name: 'Créer mon compte' })
  await send.click()
  await expect(page.getByText('Il te faut un pseudo')).toBeVisible()
  await expect(page.getByLabel('Pseudo')).toBeFocused()
  await page.getByLabel('Pseudo').fill(name)
  await page.getByLabel('E-mail').fill('pas-une-adresse')
  await page.getByLabel('Mot de passe', { exact: true }).fill('court')
  await expect(page.getByText('Il manque quelque chose')).toBeVisible()
  await expect(page.getByText('Trop court')).toBeVisible()
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD)
  await send.click()
  await expect(page.getByText('Il te faut un code')).toBeVisible()
  await page.getByLabel('Code d’invitation').fill('pas-le-bon')
  await send.click()
  await expect(page.getByText('Code faux ou expiré')).toBeVisible()
  await expect(page.getByLabel('Code d’invitation')).toBeFocused()
  await page.getByLabel('Code d’invitation').fill(await world.invite())
  await send.click()

  // Le compte Riot reste à lier, comme avec Discord ou Google.
  await expect(page).toHaveURL('/lier')
  await linkAccount(page, `${name}#EUW`)
  await page.getByRole('link', { name: 'Continuer' }).click()
  await expect(page).toHaveURL('/')
  await openMenu(page, name, isMobile)
  await menuItem(page, 'Se déconnecter', isMobile).click()
  await expect(
    page.getByRole('link', { name: 'Se connecter' }).first(),
  ).toBeVisible()

  await page.goto('/connexion?retour=/compte')
  await signIn(page, email, 'pas-le-bon-du-tout')
  await expect(page.getByText('E-mail ou mot de passe incorrect')).toBeVisible()
  await signIn(page, email, PASSWORD)
  await expect(page).toHaveURL('/compte')
  await expect(page.getByText(email)).toBeVisible()
  await expect(page.getByText('Seule connexion')).toBeVisible()
})

test('ajouter un e-mail à son compte, le changer, puis l’oublier', async ({
  player,
  visitor,
}) => {
  const { page, name } = await player('Oubli')
  const email = emailOf(name)
  await page.goto('/compte')
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('E-mail').fill(email)
  await dialog.getByLabel('Mot de passe').fill(PASSWORD)
  await dialog.getByRole('button', { name: 'Ajouter' }).click()
  await expect(page.getByText(email)).toBeVisible()

  await page.getByRole('button', { name: 'Changer' }).click()
  await dialog.getByLabel('Mot de passe actuel').fill('pas-le-bon')
  await dialog.getByLabel('Nouveau mot de passe').fill(NEW_PASSWORD)
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(dialog.getByText('Ce n’est pas ton mot de passe')).toBeVisible()
  await dialog.getByLabel('Mot de passe actuel').fill(PASSWORD)
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Mot de passe changé')).toBeVisible()

  const other = await visitor()
  await other.goto('/connexion')
  await other.getByRole('link', { name: 'Mot de passe oublié ?' }).click()
  await other.getByLabel('E-mail').fill(email)
  await other.getByRole('button', { name: 'Envoyer le lien' }).click()
  await expect(other.getByText('Regarde tes e-mails')).toBeVisible()
  await expect.poll(() => world.mailedLink(email)).toContain('/mot-de-passe?')
  const link = await world.mailedLink(email)
  await other.goto(link)
  await other.getByLabel('Nouveau mot de passe').fill(PASSWORD)
  await other.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(other).toHaveURL('/')

  // Les autres appareils sont déconnectés, et le lien ne sert plus.
  await page.goto('/compte')
  await expect(page).toHaveURL(/\/connexion\?/)
  await page.goto(link)
  await page.getByLabel('Nouveau mot de passe').fill(PASSWORD)
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Ce lien a déjà servi')).toBeVisible()
  await page.goto('/connexion')
  await signIn(page, email, PASSWORD)
  await expect(page).toHaveURL('/')
})
