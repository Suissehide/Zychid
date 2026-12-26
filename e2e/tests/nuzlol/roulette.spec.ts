import {
  champion,
  expect,
  others,
  type Someone,
  test,
  world,
} from '../../support.ts'
import { playGame, starters, startRun, teamOf } from './helpers.ts'

/** Gagne une partie avec la roulette en jeu et ces victimes, puis la lance. */
const spin = async (
  { page, riotId }: Someone,
  id: string,
  game: { championId: number; kills?: number[]; assists?: number[] },
) => {
  await world.roulette(id, true)
  await playGame(page, riotId, id, { win: true, ...game })
  await page.getByRole('link', { name: 'Lancer la roulette' }).click()
  await page
    .getByRole('button', { name: 'Lancer la roulette' })
    .filter({ visible: true })
    .click()
}

test('gagner, lancer la roulette, stocker puis échanger', async ({
  player,
}) => {
  const someone = await player('Roue')
  const { page } = someone
  const id = await startRun(page, 'Capture')
  const team = await starters(page, id)
  const victims = others(team).slice(0, 3)
  await spin(someone, id, { championId: team[0], kills: victims })
  await expect(page.getByText('Ton équipe est pleine')).toBeVisible()
  const response = await page.request.get(`/api/runs/${id}`)
  const { storage } = await response.json()
  expect(storage).toHaveLength(1)
  const won: number = storage[0].championId
  expect(victims).toContain(won)

  await page.getByRole('link', { name: 'Voir le stockage' }).click()
  await expect(page.getByText('Glisse un champion')).toBeVisible()
  await page.getByRole('button', { name: champion(won) }).click()
  await expect(page.getByText(`${champion(won)} : touche celui`)).toBeVisible()
  await page.getByRole('button', { name: champion(team[1]) }).click()
  await expect(
    page.getByText(
      `${champion(won)} rentre, ${champion(team[1])} au stockage.`,
    ),
  ).toBeVisible()
  expect(await starters(page, id)).toContain(won)

  await page.getByRole('button', { name: 'Annuler' }).click()
  await expect(page.getByText('Comme avant.')).toBeVisible()
  expect(await starters(page, id)).toEqual(team)
})

test('glisser un champion sur un autre', async ({ player, isMobile }) => {
  test.skip(isMobile, 'Le glisser se teste à la souris')
  const someone = await player('Glisse')
  const { page } = someone
  const id = await startRun(page, 'Glisser')
  const team = await starters(page, id)
  const [won = 0] = others(team)
  await world.roulette(id, true)
  await playGame(page, someone.riotId, id, {
    championId: team[0],
    win: true,
    kills: [won],
  })
  await page.getByRole('link', { name: 'Lancer la roulette' }).click()
  await expect(page.getByText('Suspense insoutenable')).toBeVisible()
  await page.getByRole('main').getByRole('button').click()
  await expect(
    page.getByRole('link', { name: 'Voir mon équipe' }),
  ).toBeVisible()
  await page.goto(`/runs/${id}?onglet=stockage`)
  await page
    .getByRole('button', { name: champion(won) })
    .dragTo(page.getByRole('button', { name: champion(team[2]) }))
  await expect(
    page.getByText(
      `${champion(won)} rentre, ${champion(team[2])} au stockage.`,
    ),
  ).toBeVisible()
  expect(await starters(page, id)).toContain(won)
})

test('avec un slot libre, la capture entre dans l’équipe', async ({
  player,
}) => {
  const someone = await player('Libre')
  const { page, riotId } = someone
  const id = await startRun(page, 'Un slot')
  const team = await starters(page, id)
  await playGame(page, riotId, id, { championId: team[0], win: false })
  const victims = others(team).slice(0, 2)
  await spin(someone, id, { championId: team[1], kills: victims })
  await expect(
    page.getByText('Et ça rentre direct dans l’équipe.'),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voir mon équipe' }).click()
  expect(await teamOf(page, id)).toHaveLength(5)
})

test('roulette vide sans kill, sauf avec l’option assists', async ({
  player,
}) => {
  const someone = await player('Support')
  const { page, riotId } = someone
  const only = await startRun(page, 'Kills')
  const [first] = await starters(page, only)
  const assists = others(await starters(page, only)).slice(0, 2)
  await world.roulette(only, true)
  await playGame(page, riotId, only, { championId: first, win: true, assists })
  await expect(page.getByText('Zéro kill, personne dedans')).toBeVisible()

  const id = await startRun(page, 'Assists', { withAssists: true })
  const team = await starters(page, id)
  await spin(someone, id, {
    championId: team[0],
    assists: others(team).slice(0, 2),
  })
  await expect(page.getByText('Ton équipe est pleine')).toBeVisible()
})

test('seul le joueur lance sa roulette', async ({ player, visitor }) => {
  const { page, riotId } = await player('Mienne')
  const id = await startRun(page, 'Pas touche')
  const team = await starters(page, id)
  await world.roulette(id, true)
  const matchId = await playGame(page, riotId, id, {
    championId: team[0],
    win: true,
    kills: others(team).slice(0, 2),
  })
  const guest = await visitor()
  await guest.goto(`/runs/${id}/roulette/${matchId}`)
  await expect(
    guest.getByText('Pas encore lancée').filter({ visible: true }),
  ).toBeVisible()
  await expect(
    guest.getByRole('button', { name: 'Lancer la roulette' }),
  ).toHaveCount(0)
})

test('la roulette est cachée jusqu’à la fin de la partie', async ({
  player,
}) => {
  const { page, riotId } = await player('Cachée')
  const id = await startRun(page, 'Surprise')
  const [first, second] = await starters(page, id)
  await world.roulette(id, true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Surprise' })).toBeVisible()
  await expect(page.getByText('Roulette en jeu')).toHaveCount(0)

  await playGame(page, riotId, id, { championId: first, win: false })
  await expect(
    page.getByText('Roulette ratée', { exact: true }).first(),
  ).toBeVisible()
  await expect(
    page.getByText('Elle était cachée dans celle-là. Double peine, ça arrive.'),
  ).toBeVisible()

  await world.roulette(id, false)
  await playGame(page, riotId, id, { championId: second, win: true })
  await expect(page.getByText('Pas de roulette')).toBeVisible()
  await expect(page.getByText('Peut-être la prochaine')).toBeVisible()
})
