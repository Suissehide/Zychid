import {
  authorize,
  expect,
  linkAccount,
  test,
  unique,
  world,
} from '../../support.ts'

test('lier un compte Riot, avec tous les faux pas', async ({ player }) => {
  const { page } = await player('Lien', { accounts: [] })
  const gameName = unique('Riot')
  await page.goto('/compte')
  await expect(page.getByText('Aucun compte lié')).toBeVisible()
  await page.getByRole('link', { name: 'Lier mon compte' }).click()

  const riotId = page.getByLabel('Riot ID')
  const next = page.getByRole('button', { name: 'Continuer' })
  await riotId.fill(gameName)
  await next.click()
  await expect(page.getByText('Il manque le dièse et le tag')).toBeVisible()
  await riotId.fill('Inconnu#EUW')
  await next.click()
  await expect(page.getByText('Aucun compte à ce nom')).toBeVisible()

  await world.rank(`${gameName}#EUW`, {
    tier: 'GOLD',
    division: 'II',
    leaguePoints: 45,
  })
  await riotId.fill(`${gameName}#EUW`)
  await next.click()
  const check = page.getByRole('button', { name: 'Vérifier' })
  await check.click()
  await expect(page.getByText('Ton icône n’a pas encore changé')).toBeVisible()

  await world.riotDown(`${gameName}#EUW`, true)
  await check.click()
  await expect(page.getByText('Riot ne répond pas')).toBeVisible()
  await world.riotDown(`${gameName}#EUW`, false)

  // Quitter la page ne perd pas la vérification en cours.
  await page.reload()
  await world.setIcon(`${gameName}#EUW`)
  await check.click()
  await expect(page.getByRole('heading', { name: 'Compte lié' })).toBeVisible()
  await expect(page.getByText('Or II')).toBeVisible()
  await page.getByRole('link', { name: 'Continuer' }).click()

  await expect(page).toHaveURL('/compte')
  await page.getByRole('button', { name: `Retirer ${gameName}` }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Retirer' })
    .click()
  await expect(page.getByText('Aucun compte lié')).toBeVisible()
})

test('un compte déjà lié revient à celui qui prouve qu’il est à lui', async ({
  player,
}) => {
  const before = await player('Avant')
  const after = await player('Apres', { accounts: [] })
  const { page } = after
  await page.goto('/lier')
  await page.getByLabel('Riot ID').fill(before.riotId)
  await page.getByRole('button', { name: 'Continuer' }).click()
  await expect(page.getByText('Ce compte est déjà lié')).toBeVisible()
  await page.getByRole('button', { name: 'Prouver que c’est le mien' }).click()
  await world.setIcon(before.riotId)
  await page.getByRole('button', { name: 'Vérifier' }).click()
  await expect(page.getByRole('heading', { name: 'Compte lié' })).toBeVisible()
  await before.page.goto('/compte')
  await expect(before.page.getByText('Aucun compte lié')).toBeVisible()
})

test('actualiser le rang de ses comptes', async ({ player }) => {
  const { page, riotId } = await player('Rang')
  await page.goto('/compte')
  await expect(page.getByText('Non classé')).toBeVisible()
  await world.rank(riotId, { tier: 'GOLD', division: 'I', leaguePoints: 12 })
  await page.getByRole('button', { name: 'Actualiser' }).click()
  await expect(page.getByText('Or I')).toBeVisible()
  await expect(
    page.getByRole('button', { name: /^Actualiser dans [12]:\d\d$/ }),
  ).toBeDisabled()
})

test('changer de pseudo et de langue', async ({ player }) => {
  const { page } = await player('Profil')
  const name = unique('Neuf')
  await page.goto('/compte')
  await page.getByRole('textbox', { name: 'Pseudo' }).fill(name)
  await page.getByRole('main').getByLabel('Langue').selectOption('en')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(
    page.getByRole('heading', { name: 'My account', exact: true }),
  ).toBeVisible()
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Nickname' })).toHaveValue(
    name,
  )
})

test('ajouter Google, puis se connecter avec', async ({ player, visitor }) => {
  const { page, name } = await player('Double')
  const google = `${name}g`
  await page.goto('/compte')
  await expect(page.getByText('Seule connexion')).toBeVisible()
  await page.getByRole('link', { name: 'Relier', exact: true }).click()
  await authorize(page, google)
  await expect(page).toHaveURL('/compte')
  await expect(page.getByRole('button', { name: 'Délier' })).toHaveCount(2)

  const other = await visitor()
  await other.goto('/connexion?retour=/compte')
  await other.getByRole('link', { name: 'Continuer avec Google' }).click()
  await authorize(other, google)
  await expect(other.getByRole('textbox', { name: 'Pseudo' })).toHaveValue(name)
  await other.getByRole('button', { name: 'Délier' }).first().click()
  await expect(other.getByText('Seule connexion')).toBeVisible()
})

test('supprimer son compte demande de l’écrire', async ({
  player,
  visitor,
}) => {
  const { page, name } = await player('Adieu')
  await page.goto('/compte')
  await page.getByRole('button', { name: 'Supprimer mon compte' }).click()
  const dialog = page.getByRole('dialog')
  const confirm = dialog.getByRole('button', { name: 'Supprimer' })
  await expect(confirm).toBeDisabled()
  await dialog.getByLabel('Écris SUPPRIMER pour confirmer').fill('supprimer')
  await confirm.click()
  await expect(
    page.getByRole('link', { name: 'Se connecter' }).first(),
  ).toBeVisible()

  // Le compte n'existe plus : il faut une invitation pour revenir.
  const again = await visitor()
  await again.goto('/connexion')
  await again.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(again, name)
  await expect(
    again.getByText('Tu n’as pas encore de compte ici'),
  ).toBeVisible()
})

test('ajouter un deuxième compte Riot', async ({ player }) => {
  const { page, riotId } = await player('Smurf')
  const second = `${unique('Deux')}#EUW`
  await page.goto('/compte')
  await page.getByRole('link', { name: 'Ajouter un compte' }).click()
  await linkAccount(page, second)
  await page.getByRole('link', { name: 'Continuer' }).click()
  await expect(page.getByText(riotId)).toBeVisible()
  await expect(page.getByText(second)).toBeVisible()
})
