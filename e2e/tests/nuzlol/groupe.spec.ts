import type { Page } from '@playwright/test'

import {
  authorize,
  choose,
  expect,
  expectFits,
  linkAccount,
  test,
  unique,
  wide,
  world,
} from '../../support.ts'
import { playGame, starters, startRun } from './helpers.ts'

const createGroup = async (page: Page, name: string) => {
  await page.goto('/groupes')
  await page.getByLabel('Nom du groupe').fill(name)
  await page.getByRole('button', { name: 'Créer un groupe' }).click()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  return page.url()
}

const inviteLink = async (page: Page) => {
  await page.getByRole('button', { name: 'Copier' }).click()
  await expect(page.getByRole('button', { name: 'Copié' })).toBeVisible()
  return page.evaluate(() => navigator.clipboard.readText())
}

test('« Mes groupes » est dans la navigation, sans ouvrir le menu du compte', async ({
  player,
  isMobile,
}) => {
  const { page } = await player('Navigue')
  await page.goto('/')
  if (isMobile) {
    await page.getByRole('button', { name: 'Ouvrir le menu' }).click()
  }
  await page.getByRole('link', { name: 'Mes groupes', exact: true }).click()
  await expect(page).toHaveURL('/groupes')
  await expectFits(page, '/groupes')
})

test('un ami sans compte arrive par le lien et rejoint le groupe', async ({
  player,
  visitor,
}) => {
  const owner = await player('Chef')
  const group = await createGroup(owner.page, 'Les potes')
  const link = await inviteLink(owner.page)

  const page = await visitor()
  const name = unique('Ami')
  await page.goto(link)
  await expect(
    page.getByText(`${owner.name} t’invite dans son groupe`),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Connecte-toi pour rejoindre' }).click()
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  // Un clic de travers chez Discord ne perd pas l'invitation.
  await page.getByRole('link', { name: 'Refuser' }).click()
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(page, name)
  await expect(page).toHaveURL(link)
  await page.getByRole('link', { name: 'Lier un compte' }).click()
  await linkAccount(page, `${name}#EUW`)
  await page.getByRole('link', { name: 'Continuer' }).click()
  await expect(page).toHaveURL(link)
  await page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(page).toHaveURL(group)

  await page.goto(link)
  await expect(page.getByText('Tu fais déjà partie du groupe')).toBeVisible()
  await owner.page.reload()
  await expect(owner.page.getByText(name).first()).toBeVisible()
})

test('classement, dernières actions et départ', async ({
  player,
  isMobile,
}) => {
  const owner = await player('Un')
  const friend = await player('Deux')
  const group = await createGroup(owner.page, 'Le classement')
  const link = await inviteLink(owner.page)
  await startRun(owner.page, 'Run du chef', { group: 'Le classement' })
  const id = await startRun(friend.page, 'Run de l’ami')
  await friend.page.goto(link)
  await expect(friend.page.getByLabel('Avec quel run ?')).toBeVisible()
  await friend.page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(friend.page).toHaveURL(group)

  const [first, second] = await starters(friend.page, id)
  await world.play(friend.riotId, { championId: first, win: true })
  await playGame(friend.page, friend.riotId, id, {
    championId: second,
    win: false,
  })
  await owner.page.goto(group)
  const rows = isMobile
    ? owner.page.getByRole('main').getByRole('listitem')
    : owner.page.getByRole('row')
  await expect(
    rows.filter({ hasText: 'Run de l’ami' }).filter({ visible: true }),
  ).toContainText('1')
  await expect(
    owner.page.getByText(`${friend.name} a perdu`).first(),
  ).toBeVisible()

  await friend.page.goto(group)
  await friend.page.getByRole('button', { name: 'Quitter le groupe' }).click()
  await friend.page
    .getByRole('dialog')
    .getByRole('button', { name: 'Quitter' })
    .click()
  await expect(friend.page).toHaveURL('/groupes')
  await friend.page.goto(group)
  await expect(friend.page.getByText('Cette page est privée')).toBeVisible()
})

test('l’organisateur renomme, ouvre, renouvelle le lien et retire', async ({
  player,
  visitor,
}) => {
  const { page } = await player('Gere')
  const friend = await player('Sorti')
  const group = await createGroup(page, 'À gérer')
  const old = await inviteLink(page)
  await friend.page.goto(old)
  await friend.page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(friend.page).toHaveURL(group)

  await page.reload()
  await page.getByLabel('Nom du groupe').fill('Bien géré')
  await page.getByRole('button', { name: 'Renommer' }).click()
  await expect(
    page.getByRole('heading', { name: 'Bien géré', level: 1 }),
  ).toBeVisible()

  const guest = await visitor()
  await guest.goto(group)
  await expect(guest.getByText('Cette page est privée')).toBeVisible()
  const saved = page.waitForResponse(
    (response) => response.request().method() === 'PATCH',
  )
  await choose(page, 'Public')
  await saved
  await guest.reload()
  await expect(guest.getByRole('heading', { name: 'Bien géré' })).toBeVisible()

  await page.getByRole('button', { name: 'Créer un nouveau lien' }).click()
  await expect(page.getByText('Nouveau lien prêt')).toBeVisible()
  await guest.goto(old)
  await expect(guest.getByText('Cette page est partie')).toBeVisible()

  await page.getByRole('button', { name: `Retirer ${friend.name} ?` }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Retirer' })
    .click()
  await expect(
    page.getByRole('button', { name: `Retirer ${friend.name} ?` }),
  ).toHaveCount(0)
})

test('l’organisateur supprime le groupe, les runs restent', async ({
  player,
}) => {
  const { page } = await player('Efface')
  const friend = await player('Reste')
  const group = await createGroup(page, 'À supprimer')
  const link = await inviteLink(page)
  const id = await startRun(page, 'Run gardé', { group: 'À supprimer' })
  await friend.page.goto(link)
  await friend.page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(friend.page).toHaveURL(group)
  await expect(
    friend.page.getByRole('button', { name: 'Supprimer le groupe' }),
  ).toHaveCount(0)

  await page.goto(group)
  const ask = page.getByRole('button', { name: 'Supprimer le groupe' })
  const dialog = page.getByRole('dialog')
  await ask.click()
  await expect(dialog.getByText('pour les 2 joueurs')).toBeVisible()
  await dialog.getByRole('button', { name: 'Annuler' }).click()
  await ask.click()
  await dialog.getByRole('button', { name: 'Supprimer' }).click()
  await expect(page).toHaveURL('/groupes')
  await expect(page.getByText('Groupe supprimé')).toBeVisible()
  await expect(page.getByText('À supprimer')).toHaveCount(0)
  await page.goto(`/runs/${id}`)
  await expect(page.getByRole('heading', { name: 'Run gardé' })).toBeVisible()
  await friend.page.goto('/groupes')
  await expect(friend.page.getByText('Aucun groupe')).toBeVisible()
})

test('des noms très larges ne débordent pas', async ({ player }) => {
  const { page, riotId } = await player('Large')
  const group = await createGroup(page, wide(32))
  const link = await inviteLink(page)
  const id = await startRun(page, wide(32), { group: wide(32) })
  const [first] = await starters(page, id)
  await playGame(page, riotId, id, { championId: first, win: false })
  for (const path of [
    '/',
    '/runs',
    '/commencer',
    '/regles',
    `/runs/${id}`,
    `/runs/${id}?onglet=parcours`,
    `/runs/${id}?onglet=stockage`,
    '/groupes',
    group,
    link,
  ]) {
    await expectFits(page, path)
  }
})
