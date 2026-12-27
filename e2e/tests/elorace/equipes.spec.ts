import { choose, expect, expectFits, test, wide, world } from '../../support.ts'
import { createChallenge, finishNow, joinTeam, startNow } from './helpers.ts'

const gold = (leaguePoints: number, division = 'II') => ({
  tier: 'GOLD',
  division,
  leaguePoints,
})
const AHRI = 103
const [FIRST, SECOND] = ['Les Hardstuck', 'Rang 5']

test('chacun choisit son équipe, et les LP s’additionnent', async ({
  player,
  isMobile,
}) => {
  const owner = await player('Capi', { rank: gold(10) })
  const mate = await player('Mate', { rank: gold(20) })
  const rival = await player('Rival', { rank: gold(30) })
  const { page } = owner
  const { id, link } = await createChallenge(page, 'En équipes', {
    byProgress: true,
    teams: 2,
  })
  await joinTeam(rival.page, link, SECOND)
  await joinTeam(mate.page, link, FIRST)
  await page.goto(`/defis/${id}`)
  await expect(page.getByText('3 inscrits sur 4')).toBeVisible()

  await startNow(id)
  await world.readChallenge(id)
  for (const { riotId } of [owner, mate, rival]) {
    await world.play(riotId, { championId: AHRI, win: true })
  }
  await world.rank(owner.riotId, gold(40))
  await world.rank(mate.riotId, gold(45))
  await world.rank(rival.riotId, gold(80))
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)

  const teams = page
    .locator('main ol > li')
    .filter({ has: page.locator('summary') })
  await expect(teams.first()).toContainText(FIRST)
  await expect(teams.first()).toContainText('+55')
  await expect(teams.nth(1)).toContainText('+50')
  // Le meilleur joueur est dans l'équipe battue.
  await expect(page.getByText(`${rival.name} mène en solo`)).toBeVisible()
  await expect(page.getByText('5 LP', { exact: true })).toBeVisible()

  await teams.first().locator('summary').click()
  await teams.first().getByRole('link', { name: mate.name }).click()
  const panel = page.getByRole('dialog')
  await expect(panel).toContainText('Son équipe')
  await expect(panel).toContainText(`Avec ${owner.name}, 1re sur 2`)
  await panel.getByRole('button', { name: 'Fermer' }).click()

  await page.getByRole('button', { name: 'Joueurs' }).click()
  const rows = isMobile
    ? page.locator('main ul').first().locator('> li')
    : page.locator('tbody tr')
  await expect(rows.first()).toContainText(rival.name)
  await expect(rows.first()).toContainText(SECOND)

  await page.goto(`/defis/${id}?onglet=duel`)
  await expect(page.getByText(/^(2 contre 1|1 contre 2)$/)).toBeVisible()
  await expect(page.getByText('Membre contre membre')).toBeVisible()
  await expect(page.getByText('Personne', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Deux joueurs' }).click()
  await expect(page.getByLabel('Joueur 1')).toBeVisible()

  await finishNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  await expect(page.getByText('Équipe gagnante, +55 LP')).toBeVisible()
})

test('l’organisateur déplace, équilibre, puis tout se bloque', async ({
  player,
  isMobile,
}) => {
  const owner = await player('Chef', { rank: gold(50, 'I') })
  const strong = await player('Fort', { rank: gold(40, 'I') })
  const weak = await player('Petit', { rank: gold(0, 'IV') })
  const { page } = owner
  const { id, link } = await createChallenge(page, 'À équilibrer', { teams: 2 })
  await joinTeam(strong.page, link, FIRST)
  await joinTeam(weak.page, link, SECOND)

  // Une équipe pleine ne se choisit plus.
  const late = await player('Tard')
  await late.page.goto(link)
  await expect(
    late.page.getByRole('radio', { name: `${FIRST}, Complet` }),
  ).toBeDisabled()

  await page.goto(`/defis/${id}/gerer`)
  const column = (name: string) =>
    page.locator('main section').filter({
      has: page.getByRole('heading', { name, exact: true }),
    })
  await expect(column(FIRST)).toContainText('2/2')

  // Au clavier : ouvrir, choisir, poser.
  await page.getByRole('button', { name: `Déplacer ${strong.name}` }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: SECOND })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(column(SECOND)).toContainText(strong.name)
  await expect(column(SECOND)).toContainText('2/2')

  if (!isMobile) {
    // À la souris : par la poignée, jusqu'à l'autre colonne.
    const card = column(SECOND).locator('div').filter({ hasText: weak.name })
    const from = await card.last().boundingBox()
    const to = await column(FIRST).boundingBox()
    if (!(from && to)) {
      throw new Error('Colonnes introuvables')
    }
    await page.mouse.move(from.x + 20, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(to.x + 60, to.y + to.height - 20, { steps: 5 })
    await page.mouse.up()
    await expect(column(FIRST)).toContainText(weak.name)
    await expect(column(SECOND)).not.toContainText(weak.name)
  }

  await page.getByRole('button', { name: 'Équilibrer' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('On équilibre ?')
  const confirm = dialog.getByRole('button', { name: 'Valider' })
  if (await confirm.isVisible()) {
    await confirm.click()
    await expect(page.getByText('Équipes enregistrées').last()).toBeVisible()
  } else {
    await dialog.getByRole('button', { name: 'Annuler' }).click()
  }

  await startNow(id)
  await page.reload()
  await expect(page.getByText('Les équipes sont bloquées')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Bloqué' }).first(),
  ).toBeDisabled()

  // Retiré après le début : l'équipe garde sa trace.
  await page.getByRole('button', { name: `Retirer ${weak.name}` }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Retirer' })
    .click()
  await expect(page.getByText(weak.name)).toHaveCount(0)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  const summaries = page.locator('main ol summary')
  await expect(summaries).toHaveCount(2)
  for (const summary of await summaries.all()) {
    await summary.click()
  }
  await expect(page.getByText('Retiré le')).toBeVisible()
})

test('les noms d’équipe se vérifient, et rien ne déborde', async ({
  player,
}) => {
  test.slow()
  const owner = await player('Large', { rank: gold(10) })
  const friend = await player('Ample', { rank: gold(20) })
  const { page } = owner
  await page.goto('/creer')
  await page.getByLabel('Nom du défi').fill(wide(32))
  await choose(page, 'Équipes')
  await page.getByLabel('Nom de l’équipe 1').fill('')
  await page.getByRole('button', { name: 'Créer le défi' }).click()
  await expect(page.getByText('Chaque équipe a son nom')).toBeVisible()
  await expectFits(page, '/creer')

  const { id, link } = await createChallenge(page, wide(32), { teams: 8 })
  await page.goto(`/defis/${id}/modifier`)
  for (const [index, letter] of ['W', 'M'].entries()) {
    await page
      .getByLabel(`Nom de l’équipe ${index + 1}`)
      .fill(letter.repeat(20))
  }
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page).not.toHaveURL(/modifier/)
  await expectFits(friend.page, link)
  await joinTeam(friend.page, link, 'M'.repeat(20))
  for (const path of [`/defis/${id}`, `/defis/${id}/gerer`]) {
    await expectFits(page, path)
  }
  await startNow(id)
  await world.readChallenge(id)
  for (const { riotId } of [owner, friend]) {
    await world.play(riotId, { championId: AHRI, win: true })
  }
  await world.rank(owner.riotId, gold(40))
  await world.rank(friend.riotId, gold(45))
  await world.readChallenge(id)
  for (const path of [
    '/',
    '/defis',
    `/defis/${id}`,
    `/defis/${id}?onglet=stats`,
    `/defis/${id}?onglet=duel`,
    `/defis/${id}/gerer`,
  ]) {
    await expectFits(page, path)
  }
})

test('un défi TFT en équipes', async ({ player }) => {
  const one = await player('Etoile')
  const two = await player('Lune')
  for (const { riotId } of [one, two]) {
    await world.tftRank(riotId, gold(20))
  }
  const { page } = one
  const { id, link } = await createChallenge(page, 'TFT à deux', {
    game: 'TFT',
    byProgress: true,
    teams: 2,
  })
  await joinTeam(two.page, link, SECOND)
  await startNow(id)
  await world.readChallenge(id)
  await world.playTft([
    { riotId: one.riotId, placement: 2 },
    { riotId: two.riotId, placement: 6 },
  ])
  await world.tftRank(one.riotId, gold(55))
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  await expect(page.locator('main ol > li').first()).toContainText('+35')
  await page.goto(`/defis/${id}?onglet=stats`)
  await expect(page.getByText('Les équipes', { exact: true })).toBeVisible()
  await page.goto(`/defis/${id}?onglet=duel`)
  await expect(page.getByText('Plus longue série d’un membre')).toBeVisible()
})
