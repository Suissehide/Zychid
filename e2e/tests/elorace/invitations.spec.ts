import type { Page } from '@playwright/test'

import {
  choose,
  expect,
  expectFits,
  openMenu,
  type Someone,
  test,
  unique,
  wide,
} from '../../support.ts'
import { createChallenge, join, joinTeam, startNow } from './helpers.ts'

/** Ouvre le panneau depuis la page du défi. */
const openInvite = async (page: Page, id: string) => {
  await page.goto(`/defis/${id}`)
  await page.getByRole('button', { name: 'Inviter', exact: false }).click()
  const panel = page.getByRole('dialog', { name: 'Inviter des joueurs' })
  await expect(panel).toBeVisible()
  return panel
}
const invite = async (page: Page, id: string, { name }: Someone) => {
  const panel = await openInvite(page, id)
  await panel.getByLabel('Pseudo sur Elorace').fill(name)
  await panel.getByRole('button', { name: `Inviter ${name}` }).click()
  await expect(panel.getByText(`${name} est invité`)).toBeVisible()
  return panel
}

test('inviter par pseudo, voir l’invitation, choisir son compte et rejoindre', async ({
  player,
  isMobile,
}) => {
  const owner = await player('Mira')
  const accounts = [unique('Un'), unique('Deux')].map((name) => `${name}#EUW`)
  const guest = await player('Hugo', { accounts })
  const { id } = await createChallenge(owner.page, 'Reset de printemps')
  // Juste après la création, le panneau est déjà là.
  await owner.page.getByRole('button', { name: 'Inviter des joueurs' }).click()
  await expect(owner.page.getByRole('dialog')).toBeVisible()
  const panel = await invite(owner.page, id, guest)
  await expect(panel.getByText('Envoyée à l’instant')).toBeVisible()

  const { page } = guest
  await page.goto('/')
  await expect(page.getByText(`${owner.name} t’invite`)).toBeVisible()
  await expect(
    page.getByRole('link', { name: '1 invitation' }).filter({ visible: true }),
  ).toBeVisible()
  if (isMobile) {
    await openMenu(page, guest.name, isMobile)
    await page.getByRole('link', { name: 'Mes défis 1 invitation' }).click()
  } else {
    await page.goto('/defis')
  }
  await page.getByRole('link', { name: /^Voir/ }).click()
  await expect(page).toHaveURL(`/invitations/${id}`)
  await expect(page.getByText(`${owner.name} t’invite à un défi`)).toBeVisible()
  await page.getByRole('checkbox', { name: accounts[0] }).uncheck()
  await page.getByRole('checkbox', { name: accounts[1] }).check()
  await page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(page).toHaveURL(`/defis/${id}`)
  await expect(page.getByText('2 inscrits')).toBeVisible()
  await expect(page.getByText('1 invitation')).toHaveCount(0)

  await expect(
    (await openInvite(owner.page, id)).getByText('A rejoint'),
  ).toBeVisible()
})

test('refuser, se raviser, puis bloquer et débloquer', async ({ player }) => {
  const owner = await player('Insiste')
  const guest = await player('Refuse')
  const { id } = await createChallenge(owner.page, 'Sans moi')
  await invite(owner.page, id, guest)
  const { page } = guest
  await page.goto('/defis')
  await page.getByRole('button', { name: /^Refuser/ }).click()
  await expect(page.getByText('Invitation refusée')).toBeVisible()
  await page.getByRole('button', { name: 'Annuler le refus' }).click()
  await page.getByRole('link', { name: /^Voir/ }).click()
  await page.getByRole('button', { name: 'Refuser' }).click()
  await expect(page.getByText('Invitation refusée')).toBeVisible()

  const panel = await openInvite(owner.page, id)
  await panel.getByRole('button', { name: `Réinviter ${guest.name}` }).click()
  await expect(panel.getByText('Envoyée à l’instant')).toBeVisible()
  await page.goto('/')
  await page.getByRole('button', { name: /^Refuser/ }).click()
  await page
    .getByRole('button', {
      name: `Ne plus recevoir d’invitations de ${owner.name}`,
    })
    .click()
  await expect(page.getByText('Invitation refusée')).toHaveCount(0)

  const again = await openInvite(owner.page, id)
  await again.getByLabel('Pseudo sur Elorace').fill(guest.name)
  await expect(again.getByText('N’accepte pas les invitations')).toBeVisible()
  await page.goto('/compte')
  await page.getByRole('button', { name: `Débloquer ${owner.name}` }).click()
  await expect(page.getByText('Bloqués')).toHaveCount(0)
  const free = await openInvite(owner.page, id)
  await free.getByLabel('Pseudo sur Elorace').fill(guest.name)
  await expect(
    free.getByRole('button', { name: `Réinviter ${guest.name}` }).first(),
  ).toBeVisible()
})

test('annuler : l’invité l’apprend en ouvrant l’invitation', async ({
  player,
}) => {
  const owner = await player('Change')
  const guest = await player('Attend')
  const { id } = await createChallenge(owner.page, 'Finalement non')
  const panel = await invite(owner.page, id, guest)
  await guest.page.goto(`/invitations/${id}`)
  await expect(
    guest.page.getByRole('button', { name: 'Rejoindre' }),
  ).toBeVisible()
  await panel
    .getByRole('button', { name: `Annuler l’invitation de ${guest.name}` })
    .first()
    .click()
  await expect(
    panel.getByRole('button', { name: `Inviter ${guest.name}` }),
  ).toBeVisible()
  await guest.page.reload()
  await expect(guest.page.getByText('L’invitation n’existe plus')).toBeVisible()
  await guest.page.getByRole('link', { name: 'Retour à mes défis' }).click()
  await expect(guest.page).toHaveURL('/defis')
})

test('mes potes d’abord, pseudo introuvable, et qui peut m’inviter', async ({
  player,
}) => {
  const owner = await player('Cherche')
  const friend = await player('Pote')
  const closed = await player('Ferme')
  const first = await createChallenge(owner.page, 'Le premier')
  await join(friend.page, first.link)
  await closed.page.goto('/compte')
  await choose(closed.page, 'Personne')
  await closed.page.reload()
  await expect(
    closed.page.getByRole('radio', { name: /^Personne/ }),
  ).toBeChecked()

  const { id } = await createChallenge(owner.page, 'Le second')
  const panel = await openInvite(owner.page, id)
  await expect(panel.getByText('T’as déjà joué avec')).toBeVisible()
  await expect(panel.getByText('1 défi avec toi')).toBeVisible()
  const search = panel.getByLabel('Pseudo sur Elorace')
  await search.fill('xX_Teemo_Xx')
  await expect(panel.getByRole('alert')).toHaveText('Personne avec ce pseudo.')
  await expect(panel.getByRole('button', { name: 'Copier' })).toBeVisible()
  await search.fill(closed.name)
  await expect(panel.getByText('N’accepte pas les invitations')).toBeVisible()
  await search.fill('')
  await panel.getByRole('button', { name: `Inviter ${friend.name}` }).click()
  // La ligne reste en place : le clic suivant ne tombe pas sur un autre.
  await expect(
    panel.getByText('Il verra ton invitation sur son accueil'),
  ).toBeVisible()
})

test('défi commencé, puis équipes complètes', async ({ player }) => {
  const owner = await player('Orga')
  const guest = await player('Tard')
  const { id } = await createChallenge(owner.page, 'Déjà parti')
  await invite(owner.page, id, guest)
  await startNow(id)
  await guest.page.goto('/')
  await expect(guest.page.getByText(/^Ça a commencé le/)).toBeVisible()

  const teams = await createChallenge(owner.page, 'Complet', { teams: 2 })
  await invite(owner.page, teams.id, guest)
  await guest.page.goto(`/invitations/${teams.id}`)
  await guest.page.locator('label').filter({ hasText: 'Rang 5' }).click()
  await expect(
    guest.page.getByRole('button', { name: 'Rejoindre Rang 5' }),
  ).toBeVisible()
  await expect(
    guest.page.getByRole('button', { name: 'Refuser' }),
  ).toBeVisible()
  await joinTeam(guest.page, teams.link, 'Rang 5')
})

test('les noms les plus longs tiennent à l’écran', async ({ player }) => {
  const owner = await player('Long')
  const guest = await player('Large')
  await owner.page.goto('/compte')
  await owner.page.getByLabel('Pseudo', { exact: true }).fill(wide(16))
  await owner.page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(owner.page.getByText('Profil enregistré')).toBeVisible()
  const { id } = await createChallenge(owner.page, wide(32))
  await invite(owner.page, id, guest)
  await expectFits(guest.page, '/')
  await expectFits(guest.page, '/defis')
  await expectFits(guest.page, `/invitations/${id}`)
  await guest.page.getByRole('button', { name: 'Refuser' }).click()
  await expectFits(guest.page, `/invitations/${id}`)
  await expectFits(guest.page, '/compte')
})
