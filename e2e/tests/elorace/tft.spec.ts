import { choose, expect, expectFits, test, world } from '../../support.ts'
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

test('un défi TFT : création, invitation, parties et classement', async ({
  player,
  visitor,
  isMobile,
}) => {
  const owner = await player('Table')
  const friend = await player('Carton')
  await world.tftRank(owner.riotId, gold(50))
  await world.tftRank(friend.riotId, gold(10))
  const { page } = owner
  const { id, link } = await createChallenge(page, 'Course TFT', {
    game: 'TFT',
    isPublic: true,
  })
  const guest = await visitor()
  await guest.goto(link)
  await expect(guest.getByText('file classée')).toBeVisible()
  await expect(guest.getByText('la meilleure place moyenne')).toBeVisible()
  await join(friend.page, link)
  await startNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  await expect(page.getByText('C’est parti')).toBeVisible()

  // Une partie LoL ne compte pas dans un défi TFT.
  await world.play(friend.riotId, { championId: 103, win: true })
  await world.playTft([
    { riotId: friend.riotId, placement: 1, trait: 'TFT19_Arcanist' },
    { riotId: owner.riotId, placement: 6 },
  ])
  await world.tftRank(friend.riotId, gold(70))
  await world.readChallenge(id)
  await page.reload()
  const rows = ranking(page, isMobile)
  await expect(rows.first()).toContainText(friend.name)
  await expect(rows.first()).toContainText('+60')
  if (isMobile) {
    await rows.first().locator('summary').click()
    await expect(rows.first()).toContainText('Arcaniste')
  } else {
    await expect(rows.first()).toContainText('1 sur 1')
    await expect(rows.first()).toContainText('100 % de top 4')
  }
  await expect(page.getByText('Bas de tableau').first()).toBeVisible()
  await rows
    .first()
    .getByRole('link', {
      name: isMobile ? 'Voir ses parties du défi' : friend.name,
    })
    .click()
  const panel = page.getByRole('dialog')
  await expect(panel).toContainText('Ses places')
  await expect(panel).toContainText('Traits joués')
  await expect(panel).toContainText('Unités jouées')
  await expect(panel).toContainText('Garen')

  await page.goto(`/defis/${id}?onglet=stats`)
  await expect(page.getByText('Les traits du défi')).toBeVisible()
  await page.goto(`/defis/${id}?onglet=duel`)
  await expect(page.getByText('partie à la même table')).toBeVisible()
  await expect(
    page.getByText('Place moyenne, la plus basse gagne'),
  ).toBeVisible()
  for (const tab of ['', '?onglet=stats', '?onglet=duel']) {
    await expectFits(page, `/defis/${id}${tab}`)
  }
})

test('à égalité de rang, la place moyenne départage', async ({
  player,
  isMobile,
}) => {
  const one = await player('Premier')
  const two = await player('Deuxieme')
  const { page } = one
  const { id, link } = await createChallenge(page, 'Égalité', { game: 'TFT' })
  await join(two.page, link)
  await startNow(id)
  await world.playTft([
    { riotId: one.riotId, placement: 4 },
    { riotId: two.riotId, placement: 2 },
  ])
  await world.tftRank(one.riotId, gold(40))
  await world.tftRank(two.riotId, gold(40))
  await world.readChallenge(id)
  await finishNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  await expect(page.getByText('Vainqueur')).toBeVisible()
  await expect(
    page.getByText('passe devant à la place moyenne : 2,0 contre 4,0'),
  ).toBeVisible()
  await expect(ranking(page, isMobile).first()).toContainText(two.name)
})

test('un nouveau set pendant le défi : la page l’explique', async ({
  player,
}) => {
  const { page, riotId } = await player('Reset')
  await world.tftRank(riotId, gold(40))
  const { id } = await createChallenge(page, 'Deux sets', { game: 'TFT' })
  await startNow(id)
  await world.playTft([{ riotId, placement: 3 }])
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  await expect(page.getByText('Un nouveau set est arrivé')).toHaveCount(0)
  await world.playTft([{ riotId, placement: 3 }], 20)
  await world.readChallenge(id)
  await page.reload()
  await expect(page.getByText('Un nouveau set est arrivé')).toBeVisible()
  await expect(page.getByText(/^Nouveau set le/).first()).toBeVisible()
})

test('mes défis se trient par jeu, dès qu’il y en a deux', async ({
  player,
}) => {
  const { page } = await player('Deux jeux')
  await createChallenge(page, 'Sur LoL')
  await page.goto('/defis?onglet=a-venir')
  const filter = page.getByRole('navigation', { name: 'Jeu' })
  await expect(page.getByText('Sur LoL')).toBeVisible()
  await expect(filter).toHaveCount(0)
  await createChallenge(page, 'Sur TFT', { game: 'TFT' })
  await page.goto('/defis?onglet=a-venir')
  await filter.getByRole('link', { name: 'TFT' }).click()
  await expect(page.getByText('Sur TFT')).toBeVisible()
  await expect(page.getByText('Sur LoL')).toHaveCount(0)
  await filter.getByRole('link', { name: 'Tous' }).click()
  await expect(page.getByText('Sur LoL')).toBeVisible()
})

test('un compte jamais passé par TFT peut venir, et Valorant attend', async ({
  player,
}) => {
  const { page } = await player('Novice', { rank: gold(20) })
  await page.goto('/creer')
  await expect(page.getByText('Or II, 20 LP')).toBeVisible()
  await expect(page.getByRole('radio', { name: /Valorant/ })).toBeDisabled()
  await choose(page, 'TFT')
  await expect(
    page.getByText('Jamais joué à TFT', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText('Ce compte n’a jamais joué à TFT')).toBeVisible()
  await expect(
    page.getByText('la meilleure place moyenne passe devant'),
  ).toBeVisible()
})

test('le jeu se change avant le début, plus après', async ({ player }) => {
  const { page } = await player('Change')
  const { id } = await createChallenge(page, 'Hésitation')
  await page.goto(`/defis/${id}/modifier`)
  await choose(page, 'TFT')
  const saved = page.waitForResponse(
    (response) => response.request().method() === 'PATCH',
  )
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await saved
  await page.goto(`/defis/${id}`)
  await expect(page.locator('header').getByText('TFT').first()).toBeVisible()
  await startNow(id)
  await page.goto(`/defis/${id}/modifier`)
  await expect(page.getByText('Bloqué depuis le début').first()).toBeVisible()
  await expect(page.getByRole('radio', { name: /TFT/ })).toHaveCount(0)
})
