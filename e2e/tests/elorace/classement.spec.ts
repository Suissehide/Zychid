import { expect, test, unique, world } from '../../support.ts'
import {
  createChallenge,
  finishNow,
  join,
  ranking,
  startNow,
} from './helpers.ts'

const gold = (leaguePoints: number, division = 'II') => ({
  tier: 'GOLD',
  division,
  leaguePoints,
})
const AHRI = 103
const GAREN = 86

test('les parties font bouger le classement au rang final', async ({
  player,
  isMobile,
}) => {
  const owner = await player('Haut', { rank: gold(50) })
  const friend = await player('Bas', { rank: gold(10) })
  const { page } = owner
  const { id, link } = await createChallenge(page, 'Le climb')
  await join(friend.page, link)
  await startNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  const rows = ranking(page, isMobile)
  await expect(page.getByText('C’est parti')).toBeVisible()
  await expect(rows.first()).toContainText(owner.name)

  await world.play(friend.riotId, { championId: AHRI, win: true })
  await world.rank(friend.riotId, gold(70))
  // Le délai entre deux lectures : on oublie celle du départ.
  await world.ageChallenge(id, 0)
  await page.reload()
  await page.getByRole('button', { name: 'Actualiser' }).click()
  await expect(rows.first()).toContainText(friend.name)
  await expect(rows.first()).toContainText('+60')
  await expect(rows.nth(1)).toContainText(owner.name)

  // La fiche du joueur, puis retour au classement.
  if (isMobile) {
    await rows.first().locator('summary').click()
  }
  await rows
    .first()
    .getByRole('link', {
      name: isMobile ? 'Voir ses parties du défi' : friend.name,
    })
    .click()
  const panel = page.getByRole('dialog')
  await expect(panel).toContainText('1re sur 2')
  await panel.getByRole('button', { name: 'Fermer' }).click()
  await expect(panel).toHaveCount(0)
})

test('à la progression, celui qui prend le plus de LP passe devant', async ({
  player,
  isMobile,
}) => {
  const strong = await player('Fort', { rank: gold(90, 'I') })
  const weak = await player('Faible', { rank: gold(0, 'IV') })
  const { page } = strong
  const { id, link } = await createChallenge(page, 'Progression', {
    byProgress: true,
  })
  await join(weak.page, link)
  await startNow(id)
  await world.readChallenge(id)
  await world.play(strong.riotId, { championId: GAREN, win: true })
  await world.rank(strong.riotId, gold(99, 'I'))
  await world.play(weak.riotId, { championId: AHRI, win: true })
  await world.rank(weak.riotId, gold(30, 'IV'))
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  const rows = ranking(page, isMobile)
  await expect(rows.first()).toContainText(weak.name)
  await expect(rows.first()).toContainText('+30')
  await expect(rows.nth(1)).toContainText('+9')
})

test('deux comptes donnent deux lignes, sous le même pseudo', async ({
  player,
  isMobile,
}) => {
  const main = `${unique('Main')}#EUW`
  const smurf = `${unique('Smurf')}#EUW`
  await world.rank(main, gold(80))
  await world.rank(smurf, gold(5))
  const { page, name } = await player('Duo', { accounts: [main, smurf] })
  const { id } = await createChallenge(page, 'Deux comptes', {
    allAccounts: true,
  })
  await startNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  const rows = ranking(page, isMobile)
  await expect(rows).toHaveCount(2)
  for (const [index, riotId] of [main, smurf].entries()) {
    await expect(rows.nth(index)).toContainText(name)
    await expect(rows.nth(index)).toContainText(riotId)
  }

  // La fiche d'un compte mène à l'autre.
  if (isMobile) {
    await rows.first().locator('summary').click()
  }
  await rows.first().getByRole('link').first().click()
  await page
    .getByRole('dialog')
    .getByRole('link', { name: 'Voir', exact: true })
    .click()
  await expect(page.getByRole('dialog')).toContainText('2e au départ')
})

test('stats et face-à-face', async ({ player }) => {
  const one = await player('Alpha', { rank: gold(20) })
  const two = await player('Beta', { rank: gold(40) })
  const { page } = one
  const { id, link } = await createChallenge(page, 'Les chiffres')
  await join(two.page, link)
  await startNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}?onglet=stats`)
  await expect(page.getByText('Rien à compter')).toBeVisible()

  for (const { riotId } of [one, two]) {
    await world.play(riotId, { championId: AHRI, win: true, kills: [GAREN] })
    await world.rank(riotId, gold(60))
  }
  await world.readChallenge(id)
  await page.reload()
  await expect(page.getByText('Winrate du groupe')).toBeVisible()
  await expect(page.getByText('Les records')).toBeVisible()
  await page.getByRole('link', { name: 'Face-à-face' }).click()
  await expect(page.getByLabel('Joueur 1')).toBeVisible()
  await expect(page.getByLabel('Joueur 2')).toBeVisible()
  await expect(page.getByText('LP par partie').first()).toBeVisible()
})

test('au maximum de parties, le rang est bloqué', async ({ player }) => {
  const { page, riotId, name } = await player('Plein', { rank: gold(10) })
  const { id } = await createChallenge(page, 'Une seule', { maxGames: 1 })
  await startNow(id)
  await world.readChallenge(id)
  await world.play(riotId, { championId: AHRI, win: true })
  await world.rank(riotId, gold(30))
  await world.readChallenge(id)
  await world.play(riotId, { championId: AHRI, win: false })
  await world.rank(riotId, gold(5))
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  await expect(page.getByText(`${name} a joué ses 1 partie`)).toBeVisible()
  await expect(
    page.getByText('30 LP').filter({ visible: true }).first(),
  ).toBeVisible()
  await expect(page.getByText('5 LP', { exact: true })).toHaveCount(0)
})

test('Riot en panne : la page le dit', async ({ player }) => {
  const { page, riotId } = await player('Panne', { rank: gold(10) })
  const { id } = await createChallenge(page, 'Riot dort')
  await startNow(id)
  await world.riotDown(riotId, true)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  await expect(page.getByText('Riot ne répond pas')).toBeVisible()
})

test('la fin : vainqueur, invitation fermée, puis on relance', async ({
  player,
  visitor,
}) => {
  const winner = await player('Champion', { rank: gold(75) })
  const loser = await player('Second', { rank: gold(15) })
  const { page } = winner
  const { id, link } = await createChallenge(page, 'Finale', {
    isPublic: true,
    maxGames: 42,
  })
  await join(loser.page, link)
  await startNow(id)
  await world.play(winner.riotId, { championId: GAREN, win: true })
  await world.readChallenge(id)
  await finishNow(id)
  await world.readChallenge(id)
  const guest = await visitor()
  await guest.goto(`/defis/${id}`)
  await expect(guest.getByText('Vainqueur')).toBeVisible()
  await expect(guest.getByRole('heading', { name: winner.name })).toBeVisible()
  await guest.goto(link)
  await expect(guest.getByText('Ce défi est terminé')).toBeVisible()

  await page.goto(`/defis/${id}`)
  await page.getByRole('link', { name: 'Relancer un défi' }).click()
  await expect(page.getByLabel('Nom du défi')).toHaveValue('Finale')
  await expect(page.getByLabel('Nombre maximal de parties')).toHaveValue('42')
  await page.getByRole('button', { name: 'Créer le défi' }).click()
  await expect(page.getByText('Défi créé')).toBeVisible()
})
