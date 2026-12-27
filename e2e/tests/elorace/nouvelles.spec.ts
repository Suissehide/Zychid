import { expect, expectFits, test, world } from '../../support.ts'
import { createChallenge, join, startNow } from './helpers.ts'

const gold = (leaguePoints: number) => ({
  tier: 'GOLD',
  division: 'II',
  leaguePoints,
})

test('ce qui a bougé pendant mon absence, sur l’accueil et dans le salon', async ({
  player,
}) => {
  const mira = await player('Mira', { rank: gold(40) })
  const hugo = await player('Hugo', { rank: gold(20) })
  const { id, link } = await createChallenge(mira.page, 'La revanche')
  await join(hugo.page, link)
  const webhook = `123456789012345678/${mira.name}_${'x'.repeat(30)}`
  await mira.page.request.put(`/api/challenges/${id}/discord`, {
    headers: { origin: new URL(mira.page.url()).origin },
    data: {
      link: `https://discord.com/api/webhooks/${webhook}`,
      name: 'ranked',
      timeZone: 'Europe/Paris',
    },
  })
  await hugo.page.goto(`/defis/${id}`)
  await expect(hugo.page.getByText('Envoyés dans #ranked')).toBeVisible()
  await expect(hugo.page.getByText(`C’est ${mira.name}, l’orga`)).toBeVisible()

  await startNow(id)
  await world.readChallenge(id)
  const noon = new Date()
  noon.setUTCHours(12, 0, 0, 0)
  await world.announce(noon)
  // Hugo gagne une partie, et passe devant.
  await world.play(hugo.riotId, { championId: 86, win: true })
  await world.rank(hugo.riotId, gold(70))
  await world.readChallenge(id)
  await world.announce(noon)
  expect(await world.salon(webhook)).toEqual([
    `${hugo.name} prend la 1re place`,
  ])

  const { page } = hugo
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Pendant que t’étais pas là' }),
  ).toBeVisible()
  await expect(page.getByText(`T’es passé devant ${mira.name}`)).toBeVisible()
  await expect(page.getByText('La revanche, te voilà 1re')).toBeVisible()
  await expectFits(page, '/')
  await mira.page.goto('/')
  await expect(
    mira.page.getByText('La revanche, 30 LP à rattraper'),
  ).toBeVisible()

  // Une visite plus tard, c'est déjà vu.
  await world.absence(hugo.id, 2)
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'La revanche' }).first(),
  ).toBeVisible()
  await expect(page.getByText('Pendant que t’étais pas là')).toHaveCount(0)

  await mira.page.goto('/compte')
  const show = mira.page.getByRole('switch', { name: /^Montrer « Pendant/ })
  const saved = mira.page.waitForResponse(
    (response) => response.request().method() === 'PATCH',
  )
  await show.click()
  await expect(show).not.toBeChecked()
  await saved
  await mira.page.goto('/')
  await expect(
    mira.page.getByRole('heading', { name: 'La revanche' }).first(),
  ).toBeVisible()
  await expect(mira.page.getByText('Pendant que t’étais pas là')).toHaveCount(0)
})
