import type { Page } from '@playwright/test'

import { choose, expect, world } from '../../support.ts'

/** Ce que le formulaire propose d'abord. */
const START_TEAMS = 4

/** Crée un défi par le formulaire et rend son identifiant et son lien d'invitation. */
export const createChallenge = async (
  page: Page,
  name: string,
  {
    isPublic = false,
    byProgress = false,
    maxGames,
    allAccounts = false,
    game,
    teams = 0,
  }: {
    isPublic?: boolean
    byProgress?: boolean
    maxGames?: number
    allAccounts?: boolean
    game?: 'TFT'
    /** Nombre d'équipes ; zéro en solo. */
    teams?: number
  } = {},
) => {
  await page.goto('/creer')
  await page.getByLabel('Nom du défi').fill(name)
  if (game) {
    await choose(page, game)
  }
  if (teams) {
    await choose(page, 'Équipes')
    const step = teams > START_TEAMS ? 'plus' : 'moins'
    for (let left = Math.abs(teams - START_TEAMS); left > 0; left--) {
      await page.getByRole('button', { name: `Une équipe de ${step}` }).click()
    }
  }
  if (isPublic) {
    await choose(page, 'Public')
  }
  if (byProgress) {
    await choose(page, 'Progression')
  }
  if (maxGames) {
    await page.getByLabel('Nombre maximal de parties').fill(String(maxGames))
  }
  if (allAccounts) {
    for (const account of await page.getByRole('checkbox').all()) {
      await account.check()
    }
  }
  await page.getByRole('button', { name: 'Créer le défi' }).click()
  await expect(page.getByText('Défi créé')).toBeVisible()
  const id = new URL(page.url()).pathname.split('/')[2] ?? ''
  return { id, link: await inviteLink(page) }
}

export const inviteLink = async (page: Page) => {
  await page.getByRole('button', { name: 'Copier' }).click()
  await expect(page.getByRole('button', { name: 'Copié' })).toBeVisible()
  return page.evaluate(() => navigator.clipboard.readText())
}

export const join = async (page: Page, link: string) => {
  await page.goto(link)
  await page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(page).toHaveURL(/\/defis\/[\w-]+$/)
}

/** Choisit son équipe sur l'invitation. */
export const joinTeam = async (page: Page, link: string, team: string) => {
  await page.goto(link)
  await page.locator('label').filter({ hasText: team }).click()
  await page.getByRole('button', { name: `Rejoindre ${team}` }).click()
  await expect(page).toHaveURL(/\/defis\/[\w-]+$/)
}

/** Le défi part demain : deux jours plus tard, il est en cours. */
export const startNow = (id: string) => world.ageChallenge(id, 2)
/** Quatre semaines et demie plus tard, il est fini. */
export const finishNow = (id: string) => world.ageChallenge(id, 32)

/** Les lignes du classement, dans le tableau ou dans la liste du téléphone. */
export const ranking = (page: Page, isMobile: boolean) =>
  isMobile
    ? page.locator('main ul').first().locator('> li')
    : page.locator('tbody tr')
