import { expect, expectFits, test, wide, world } from '../../support.ts'
import {
  createChallenge,
  finishNow,
  join,
  joinTeam,
  ranking,
  startNow,
} from './helpers.ts'

const gold = (leaguePoints: number) => ({
  tier: 'GOLD',
  division: 'II',
  leaguePoints,
})
const TAG = 'En live sur Twitch'

test('je relie ma chaîne, je me cache, je la délie', async ({ player }) => {
  const [first, second] = [await player('Mira'), await player('Sacha')]
  const { page, name } = first
  await page.goto('/compte')
  await page.getByRole('link', { name: 'Relier ma chaîne' }).click()
  await page.getByRole('link', { name: 'Refuser' }).click()
  await expect(page.getByText('T’as annulé sur Twitch')).toBeVisible()

  const authorize = async (code: string) => {
    await page.getByLabel('Pseudo').fill(code)
    await page.getByRole('button', { name: 'Autoriser' }).click()
  }
  await page.getByRole('link', { name: 'Relier ma chaîne' }).click()
  await authorize('panne')
  await expect(page.getByRole('alert')).toContainText('Twitch ne répond pas')
  await page.getByRole('link', { name: 'Réessayer' }).click()
  await authorize(name)
  await expect(page.getByText('Ta chaîne')).toBeVisible()
  await expect(page.getByText(name, { exact: true }).last()).toBeVisible()

  const toggle = page.getByRole('switch', { name: /Montrer quand/ })
  await expect(toggle).toBeChecked()
  await toggle.click()
  await expect(toggle).not.toBeChecked()
  await page.reload()
  await expect(toggle).not.toBeChecked()

  // La même chaîne ne se relie pas deux fois.
  await second.page.goto('/compte')
  await second.page.getByRole('link', { name: 'Relier ma chaîne' }).click()
  await second.page.getByLabel('Pseudo').fill(name)
  await second.page.getByRole('button', { name: 'Autoriser' }).click()
  await expect(second.page.getByRole('alert')).toContainText(
    `${name} est déjà reliée`,
  )

  await page.getByRole('button', { name: 'Délier' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Délier' }).click()
  await expect(page.getByText('Chaîne déliée')).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Relier ma chaîne' }),
  ).toBeVisible()
})

test('le live se voit pendant le défi, et mène à la chaîne', async ({
  player,
  isMobile,
}) => {
  const me = await player('Leo', { rank: gold(20) })
  const mira = await player('Mira', { rank: gold(60) })
  const { page } = me
  const { id, link } = await createChallenge(page, 'Course du soir')
  await join(mira.page, link)
  const channel = { id: mira.id, login: mira.name.toLowerCase() }
  await world.stream(channel, 'lol', { title: 'On monte', viewers: 12_400 })

  // Pas encore commencé : rien.
  await page.goto(`/defis/${id}`)
  await expect(page.getByText('Avant le début')).toBeVisible()
  await expect(page.getByText(/live/i)).toHaveCount(0)

  await startNow(id)
  await world.readChallenge(id)
  await world.play(mira.riotId, { championId: 103, win: true })
  await world.readChallenge(id)
  await world.stream(channel, 'lol', { title: 'On monte', viewers: 12_400 })
  await page.goto(`/defis/${id}`)
  const rows = ranking(page, isMobile)
  await expect(rows.first()).toContainText(TAG)
  await expect(rows.nth(1)).not.toContainText(TAG)
  const block = page.getByRole('region', { name: 'En live' })
  await expect(block).toContainText('1 joueur')
  await expect(block).toContainText('On monte')
  await expect(block).toContainText(/12\s400/)

  const url = `https://www.twitch.tv/${channel.login}`
  await expect(
    page.getByRole('link', { name: `${mira.name} est en live` }),
  ).toHaveAttribute('href', url)
  const opened = page.waitForEvent('popup')
  await block.getByRole('link', { name: `Regarder ${mira.name}` }).click()
  expect((await opened).url()).toBe(url)

  await page.goto(`/defis/${id}?joueur=${await rowId(page, mira.name)}`)
  const panel = page.getByRole('dialog')
  await expect(panel).toContainText('Pas de miniature')
  await expect(panel).toContainText('Depuis 1 h 20')
  await expect(
    panel.getByRole('link', { name: 'Regarder sur Twitch' }),
  ).toHaveAttribute('href', url)

  await page.goto('/defis')
  await expect(
    page.getByRole('link', { name: `${mira.name} est en live` }),
  ).toHaveAttribute('href', url)

  // Sur un autre jeu, puis hors ligne, puis le défi fini : rien.
  for (const change of [
    () => world.stream(channel, 'tft'),
    () => world.stream(channel, null),
    async () => {
      await world.stream(channel, 'lol')
      await finishNow(id)
      await world.readChallenge(id)
    },
  ]) {
    await change()
    await page.goto(`/defis/${id}`)
    await expect(rows.first()).toBeVisible()
    await expect(page.getByText(/live/i)).toHaveCount(0)
  }
})

const rowId = async (page: import('@playwright/test').Page, name: string) => {
  const { players } = await page.evaluate(
    async (url) => (await fetch(url)).json(),
    `/api/challenges/${new URL(page.url()).pathname.split('/')[2]}`,
  )
  return players.find(
    ({ displayName }: { displayName: string }) => displayName === name,
  ).id
}

test('en équipes, l’étiquette passe de l’équipe au joueur', async ({
  player,
}) => {
  const owner = await player('Capi', { rank: gold(10) })
  const rival = await player('Rival', { rank: gold(30) })
  const { page } = owner
  const { id, link } = await createChallenge(page, 'Équipes et direct', {
    teams: 2,
  })
  await joinTeam(rival.page, link, 'Rang 5')
  await startNow(id)
  await world.readChallenge(id)
  await world.stream({ id: rival.id, login: rival.name.toLowerCase() }, 'lol')
  await page.goto(`/defis/${id}`)
  const team = page
    .locator('main ol > li')
    .filter({ has: page.locator('summary') })
    .filter({ hasText: 'Rang 5' })
  const tag = page.locator('summary').getByText(TAG).filter({ visible: true })
  await expect(team.locator(tag)).toHaveCount(1)
  await team.locator('summary').click()
  await expect(team.locator(tag)).toHaveCount(0)
  await expect(
    team.getByRole('listitem').filter({ hasText: rival.name }),
  ).toContainText(TAG)
})

test('tout tient avec des noms et des titres au plus large', async ({
  player,
}) => {
  const owner = await player('Large', { rank: gold(10) })
  const { page } = owner
  const { id, link } = await createChallenge(page, 'Au plus large')
  const guests = await Promise.all(
    [1, 2, 3, 4].map((n) => player(`WWWWWWW${n}`, { rank: gold(n * 20) })),
  )
  for (const guest of guests) {
    await join(guest.page, link)
  }
  await startNow(id)
  await world.readChallenge(id)
  for (const guest of guests) {
    await world.stream({ id: guest.id, login: guest.name }, 'lol', {
      title: wide(140),
      viewers: 1_234_567,
    })
  }
  await page.goto(`/defis/${id}`)
  await page.getByRole('button', { name: 'Voir l’autre' }).click()
  await expect(
    page.getByRole('region', { name: 'En live' }).getByRole('listitem'),
  ).toHaveCount(4)
  await expectFits(page, `/defis/${id}`)
  const leader = await rowId(page, guests[3]?.name ?? '')
  await expectFits(page, `/defis/${id}?joueur=${leader}`)
  await expectFits(page, '/defis')
  await world.stream({ id: owner.id, login: owner.name.padEnd(25, 'W') }, null)
  await expectFits(page, '/compte')
})
