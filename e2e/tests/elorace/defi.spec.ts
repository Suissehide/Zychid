import {
  authorize,
  expect,
  expectFits,
  linkAccount,
  test,
  unique,
  wide,
  world,
} from '../../support.ts'
import { createChallenge, finishNow, join, startNow } from './helpers.ts'

test('le formulaire refuse un défi incomplet', async ({ player }) => {
  const { page, riotId } = await player('Forme')
  await page.goto('/creer')
  const submit = page.getByRole('button', { name: 'Créer le défi' })
  await page.getByRole('checkbox', { name: riotId }).uncheck()
  await page.getByLabel('Nombre maximal de parties').fill('0')
  await submit.click()
  await expect(page.getByText('Donne-lui un nom')).toBeVisible()
  await expect(page.getByText('Entre 1 et 1000')).toBeVisible()
  await expect(page.getByText('Choisis au moins un compte')).toBeVisible()
  await page.getByRole('button', { name: /^Fin/ }).click()
  const calendar = page.getByRole('dialog', { name: 'Fin' })
  for (let month = 0; month < 3; month += 1) {
    await calendar.getByRole('button', { name: 'Mois précédent' }).click()
  }
  await calendar.getByRole('button', { name: / 10 / }).click()
  await calendar.getByRole('button', { name: 'Valider' }).click()
  await expect(page.getByText('La fin est avant le début')).toBeVisible()
  await expect(page).toHaveURL('/creer')
})

test('une date se choisit au clavier, écrite dans la langue du site', async ({
  player,
}) => {
  const { page } = await player('Date')
  await page.goto('/creer')
  const start = page.getByRole('button', { name: /^Début/ })
  await start.click()
  const calendar = page.getByRole('dialog', { name: 'Début' })
  await expect(calendar.locator('[aria-pressed="true"]')).toBeFocused()
  const next = await page.evaluate(() => {
    const day = new Date()
    day.setDate(1)
    day.setMonth(day.getMonth() + 2)
    return new Intl.DateTimeFormat('fr', {
      month: 'long',
      year: 'numeric',
    }).format(day)
  })
  // Assez de jours pour arriver à ce mois depuis la date proposée.
  for (let week = 0; week < 10; week += 1) {
    if (await calendar.getByText(next).isVisible()) {
      break
    }
    await page.keyboard.press('ArrowDown')
  }
  await page.keyboard.press('Enter')
  await calendar.getByLabel('Heure').selectOption('9')
  await calendar.getByLabel('Minutes').selectOption('30')
  await calendar.getByRole('button', { name: 'Valider' }).click()
  await expect(start).toBeFocused()
  await expect(start).toHaveText(new RegExp(`^\\d+(er)? ${next} à 9:30$`))
})

test('sans compte Riot, on commence par en lier un', async ({ player }) => {
  const { page, name } = await player('Sans', { accounts: [] })
  await page.goto('/creer')
  await page.getByRole('link', { name: 'Lier mon compte' }).click()
  await linkAccount(page, `${name}#EUW`)
  await page.getByRole('link', { name: 'Continuer' }).click()
  await expect(page).toHaveURL('/creer')
  await expect(page.getByLabel('Nom du défi')).toBeVisible()
})

test('créer, inviter un nouveau joueur, et le voir arriver', async ({
  player,
  visitor,
}) => {
  const owner = await player('Orga')
  const { id, link } = await createChallenge(owner.page, 'La course')
  await owner.page.getByRole('link', { name: 'Voir le défi' }).click()
  await expect(owner.page.getByText('T’es tout seul au départ')).toBeVisible()

  const page = await visitor()
  const name = unique('Ami')
  await page.goto(link)
  await expect(page.getByText(`${owner.name} t’invite à un défi`)).toBeVisible()
  await page.getByRole('link', { name: 'Se connecter pour rejoindre' }).click()
  await page.getByRole('link', { name: 'Continuer avec Google' }).click()
  // Un clic de travers ne perd pas l'invitation.
  await page.getByRole('link', { name: 'Refuser' }).click()
  await page.getByRole('link', { name: 'Continuer avec Google' }).click()
  await authorize(page, name)
  await expect(page).toHaveURL(link)
  await page.getByRole('link', { name: 'Lier mon compte' }).click()
  await linkAccount(page, `${name}#EUW`)
  await page.getByRole('link', { name: 'Continuer' }).click()
  await page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(page).toHaveURL(`/defis/${id}`)
  await expect(page.getByText('2 inscrits')).toBeVisible()

  await page.goto(link)
  await expect(page.getByText('Tu es déjà inscrit')).toBeVisible()
  await owner.page.reload()
  await expect(owner.page.getByText(name).first()).toBeVisible()
})

test('ouvrir une invitation collée depuis la liste vide', async ({
  player,
}) => {
  const owner = await player('Colle')
  const { link } = await createChallenge(owner.page, 'À coller')
  const { page } = await player('Vide')
  await page.goto('/defis')
  await page.getByRole('button', { name: /lien/ }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('pas un lien !')
  await dialog.getByRole('button', { name: 'Ouvrir' }).click()
  await expect(dialog.getByRole('alert')).toBeVisible()
  await dialog.getByRole('textbox').fill(link)
  await dialog.getByRole('button', { name: 'Ouvrir' }).click()
  await expect(page).toHaveURL(link)
})

test('privé : sur invitation ; public : lisible sans compte', async ({
  player,
  visitor,
}) => {
  const { page } = await player('Vue')
  const secret = await createChallenge(page, 'Secret')
  const open = await createChallenge(page, 'Ouvert', { isPublic: true })
  const guest = await visitor()
  await guest.goto(`/defis/${secret.id}`)
  await expect(guest.getByText('Ce défi est privé')).toBeVisible()
  await guest.goto(`/defis/${open.id}`)
  await expect(guest.getByRole('heading', { name: 'Ouvert' })).toBeVisible()
  await expect(guest.getByRole('link', { name: 'Gérer' })).toHaveCount(0)
})

test('gérer avant le départ : modifier, nouveau lien, retirer, supprimer', async ({
  player,
  visitor,
}) => {
  const { page } = await player('Gere')
  const friend = await player('Sorti')
  const { id, link } = await createChallenge(page, 'Brouillon')
  await join(friend.page, link)

  await page.goto(`/defis/${id}`)
  await page.getByRole('link', { name: 'Gérer' }).click()
  await page.getByRole('link', { name: 'Modifier le défi' }).click()
  await page.getByLabel('Nom du défi').fill('Version finale')
  await page.getByLabel('Nombre maximal de parties').fill('30')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(
    page.getByRole('heading', { name: 'Version finale' }),
  ).toBeVisible()
  await expect(page.getByText('30 parties au plus')).toBeVisible()

  await page.goto(`/defis/${id}/gerer`)
  await page.getByRole('button', { name: `Retirer ${friend.name}` }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Retirer' })
    .click()
  await expect(page.getByText('Y a personne')).toBeVisible()
  await friend.page.goto(`/defis/${id}`)
  await expect(friend.page.getByText('Ce défi est privé')).toBeVisible()
  // Retiré, l'ancien lien ne le laisse pas revenir.
  await friend.page.goto(link)
  await expect(friend.page.getByText('Cette page a ragequit')).toBeVisible()

  await page.getByRole('button', { name: 'Créer un nouveau lien' }).click()
  await expect(page.getByText('Nouveau lien prêt')).toBeVisible()
  await page.getByRole('button', { name: 'Supprimer le défi' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Supprimer' })
    .click()
  await expect(page).toHaveURL('/defis')
  await expect(page.getByText('Version finale')).toHaveCount(0)
  const guest = await visitor()
  await guest.goto(`/defis/${id}`)
  await expect(guest.getByText('Cette page a ragequit')).toBeVisible()
})

test('une fois lancé, les règles sont figées mais on peut encore rejoindre', async ({
  player,
}) => {
  const { page } = await player('Fige')
  const late = await player('Retard')
  const { id, link } = await createChallenge(page, 'En route')
  await startNow(id)
  await page.goto(`/defis/${id}/modifier`)
  await expect(page.getByText('On change pas les règles')).toBeVisible()
  await expect(page.getByLabel('Nombre maximal de parties')).toBeDisabled()
  await page.getByLabel('Nom du défi').fill('Toujours en route')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(
    page.getByRole('heading', { name: 'Toujours en route' }),
  ).toBeVisible()

  await late.page.goto(link)
  await expect(late.page.getByText('Le défi a commencé')).toBeVisible()
  await join(late.page, link)
  await late.page.getByRole('button', { name: 'Quitter le défi' }).click()
  await late.page
    .getByRole('dialog')
    .getByRole('button', { name: 'Quitter le défi' })
    .click()
  await expect(late.page).toHaveURL('/defis')
})

test('un défi en cours ou terminé se supprime aussi', async ({ player }) => {
  const { page } = await player('Efface')
  for (const [name, move] of [
    ['Lancé', startNow],
    ['Fini', finishNow],
  ] as const) {
    const { id } = await createChallenge(page, name)
    await move(id)
    await page.goto(`/defis/${id}`)
    await page.getByRole('link', { name: 'Gérer' }).click()
    await page.getByRole('button', { name: 'Supprimer le défi' }).click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Supprimer' })
      .click()
    await expect(page).toHaveURL('/defis')
    await expect(page.getByText('Défi supprimé').first()).toBeVisible()
    await page.goto(`/defis/${id}`)
    await expect(page.getByText('Cette page a ragequit')).toBeVisible()
  }
})

test('favoris et onglets de la liste', async ({ player }) => {
  const { page } = await player('Liste')
  const soon = await createChallenge(page, 'Bientôt')
  const now = await createChallenge(page, 'Maintenant')
  const old = await createChallenge(page, 'Passé')
  await startNow(now.id)
  await finishNow(old.id)
  await page.goto(`/defis/${soon.id}`)
  const saved = page.waitForResponse(/favourite$/)
  await page.getByRole('button', { name: 'Mettre Bientôt en favori' }).click()
  await saved
  await expect(
    page.getByRole('button', { name: 'Mettre Bientôt en favori' }),
  ).toHaveAttribute('aria-pressed', 'true')

  await page.goto('/defis')
  const cards = page.getByRole('main').getByRole('link')
  const tabs = page.getByRole('navigation', { name: 'Mes défis' })
  await expect(cards.filter({ hasText: 'Maintenant' })).toHaveCount(1)
  await expect(cards.filter({ hasText: 'Passé' })).toHaveCount(0)
  for (const [tab, name] of [
    ['À venir', 'Bientôt'],
    ['Terminés', 'Passé'],
    ['Favoris', 'Bientôt'],
  ] as const) {
    await tabs.getByRole('link', { name: tab }).click()
    await expect(cards.filter({ hasText: name })).toHaveCount(1)
    await expect(cards.filter({ hasText: 'Maintenant' })).toHaveCount(0)
  }
})

test('un compte engagé dans un défi ne se retire pas', async ({ player }) => {
  const { page, name } = await player('Engage')
  await createChallenge(page, 'Retenu')
  await world.rank(`${name}#EUW`, null)
  await page.goto('/compte')
  await page.getByRole('button', { name: `Retirer ${name}` }).click()
  const dialog = page.getByRole('dialog', {
    name: `Impossible de retirer ${name}`,
  })
  await expect(dialog).toContainText('Retenu')
  await dialog.getByRole('link', { name: 'Voir le défi' }).click()
  await expect(page.getByRole('heading', { name: 'Retenu' })).toBeVisible()
})

test('des noms très larges ne débordent pas', async ({ player }) => {
  const { page } = await player('Large')
  const { id, link } = await createChallenge(page, wide(32))
  await expectFits(page, link)
  await expectFits(page, `/defis/${id}`)
  await startNow(id)
  await world.readChallenge(id)
  for (const path of [
    '/',
    '/defis',
    '/creer',
    `/defis/${id}`,
    `/defis/${id}?onglet=stats`,
    `/defis/${id}?onglet=duel`,
    `/defis/${id}/gerer`,
    `/defis/${id}/modifier`,
  ]) {
    await expectFits(page, path)
  }
})
