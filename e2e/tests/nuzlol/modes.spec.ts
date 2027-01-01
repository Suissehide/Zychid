import type { Page } from '@playwright/test'

import { isPlayedIn } from '../../../riot/src/roles.ts'
import {
  authorize,
  champion,
  expect,
  expectFits,
  linkAccount,
  test,
  unique,
  world,
} from '../../support.ts'
import { idIn, playGame, starters, startRun } from './helpers.ts'

const draw = async (page: Page, name: string) => {
  await page.getByLabel('Nom du run').fill(name)
  await page.getByRole('button', { name: 'Tirer mon équipe' }).click()
  await page.getByRole('link', { name: 'Voir mon run' }).click()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  const id = idIn(page)
  await world.roulette(id, false)
  return id
}

test('réglages, mono-rôle et hardcore', async ({ player }) => {
  const { page, riotId } = await player('Dur')
  await page.goto('/commencer')
  const change = async (label: string, button: string, times: number) => {
    const stepper = page.getByRole('group', { name: label })
    for (let click = 0; click < times; click += 1) {
      await stepper.getByRole('button', { name: button }).click()
    }
  }
  await change('Champions au départ', 'Plus', 2)
  await change('Points de loyauté', 'Moins', 3)
  await page.getByLabel('Mono-rôle').selectOption('Support')
  await page.getByText('Hardcore', { exact: true }).click()
  const id = await draw(page, 'Le dur')
  await expect(
    page.getByText('Hardcore, Mono support, 7 au départ, Loyauté 7'),
  ).toBeVisible()
  const response = await page.request.get(`/api/runs/${id}`)
  const run = await response.json()
  expect(run.starters).toHaveLength(7)
  expect(run.starters.every((one: number) => isPlayedIn(one, 'UTILITY'))).toBe(
    true,
  )
  await expect(
    page.getByRole('img', { name: 'Loyauté 7 sur 7' }).first(),
  ).toBeVisible()

  // Zed ne se joue pas support : il est hors équipe, et deux vivants y passent.
  await playGame(page, riotId, id, { championId: 238, win: false })
  await expect(page.getByText('Mort, partie 1')).toHaveCount(2)
  await expectFits(page, `/runs/${id}?onglet=stockage`)
  await expect(
    page.getByText('Hardcore : la loyauté baisse aussi'),
  ).toBeVisible()
  await expectFits(page, '/commencer')
})

test('Soul Link : un ami sans compte rejoint, puis les champions tombent par paires', async ({
  player,
  visitor,
}) => {
  const host = await player('Lien')
  await host.page.goto('/commencer')
  await host.page.getByText('Soul Link', { exact: true }).click()
  const id = await draw(host.page, 'À deux')
  await expect(host.page.getByText('Il manque ton partenaire')).toBeVisible()
  const team = await starters(host.page, id)
  // Une partie jouée en attendant ne compte pas.
  await playGame(host.page, host.riotId, id, {
    championId: team[0],
    win: false,
  })
  expect(await starters(host.page, id)).toEqual(team)
  await expectFits(host.page, `/runs/${id}`)
  await host.page.getByRole('button', { name: 'Copier' }).click()
  const link = await host.page.evaluate(() => navigator.clipboard.readText())

  const page = await visitor()
  const name = unique('Pote')
  await page.goto(link)
  await page.getByRole('link', { name: 'Continuer avec Discord' }).click()
  await authorize(page, name)
  await expect(page).toHaveURL(link)
  await page.getByRole('link', { name: 'Lier mon compte' }).click()
  await linkAccount(page, `${name}#EUW`)
  await page.getByRole('link', { name: 'Continuer' }).click()
  await expect(page.getByText(`Soul Link avec ${host.name}`)).toBeVisible()
  const friendId = await draw(page, 'L’autre moitié')
  await expect(page.getByText('Lié au run de')).toBeVisible()
  const friends = await starters(page, friendId)

  await playGame(host.page, host.riotId, id, {
    championId: team[0],
    win: false,
  })
  await expect(
    host.page.getByText(`Mort de ${champion(team[0])}`).first(),
  ).toBeVisible()
  await page.reload()
  await expect(page.getByText('Mort avec son lien')).toBeVisible()
  expect(await starters(page, friendId)).not.toContain(friends[0])
  await expectFits(page, `/runs/${friendId}`)

  // Le lien ne sert qu'une fois.
  const late = await player('Tard')
  await late.page.goto(link)
  await expect(late.page.getByText('Ce lien ne marche plus')).toBeVisible()
})

test('Soul Link : on renonce tant que personne n’est venu', async ({
  player,
}) => {
  const { page } = await player('Seul')
  await page.goto('/commencer')
  await page.getByText('Soul Link', { exact: true }).click()
  await draw(page, 'Tout seul')
  await page.getByRole('button', { name: 'Annuler ce run' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Annuler ce run' })
    .click()
  await expect(page).toHaveURL(/\/runs$/)
  await expect(page.getByText('Tout seul')).toHaveCount(0)
})

test('même départ pour tout le groupe', async ({ player }) => {
  const owner = await player('Chef')
  const friend = await player('Pote')
  const group = 'Départ égal'
  const { page } = owner
  await page.goto('/groupes')
  await page.getByLabel('Nom du groupe').fill(group)
  await page.getByRole('button', { name: 'Créer un groupe' }).click()
  await page.getByRole('switch', { name: 'Tirer un départ commun' }).click()
  await expect(page.getByText('Départ commun tiré')).toBeVisible()
  await expectFits(page, new URL(page.url()).pathname)
  await page.getByRole('button', { name: 'Copier' }).click()
  const link = await page.evaluate(() => navigator.clipboard.readText())

  await friend.page.goto(link)
  await expect(friend.page.getByText('vous aurez tous les mêmes')).toBeVisible()
  await friend.page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(friend.page).toHaveURL(/\/groupes\//)
  const mine = await startRun(page, 'Un', { group })
  const theirs = await startRun(friend.page, 'Deux', { group })
  expect(await starters(friend.page, theirs)).toEqual(
    await starters(page, mine),
  )
  await expect(page.getByText('Même départ', { exact: true })).toBeVisible()
})
