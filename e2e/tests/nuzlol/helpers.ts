import type { Page } from '@playwright/test'

import { choose, expect, world } from '../../support.ts'

interface Member {
  championId: number
  loyalty: number
  energy: number
  rest: number
}

export const idIn = (page: Page) =>
  new URL(page.url()).pathname.split('/')[2] ?? ''

/** Remplit le formulaire, tire l'équipe et ouvre le run. Aucune roulette au départ. */
export const startRun = async (
  page: Page,
  name: string,
  {
    isPrivate = false,
    withAssists = false,
    group,
  }: { isPrivate?: boolean; withAssists?: boolean; group?: string } = {},
) => {
  await page.goto('/commencer')
  await page.getByLabel('Nom du run').fill(name)
  if (isPrivate) {
    await choose(page, 'Privé')
  }
  if (withAssists) {
    await choose(page, 'Kills et assists')
  }
  if (group) {
    await page.getByLabel('Groupe, si tu en as un').selectOption(group)
  }
  await page.getByRole('button', { name: 'Tirer mon équipe' }).click()
  await expect(
    page.getByRole('heading', { name: 'Voici ton équipe' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voir mon run' }).click()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  const id = idIn(page)
  await world.roulette(id, false)
  return id
}

export const teamOf = async (page: Page, id: string) => {
  const response = await page.request.get(`/api/runs/${id}`)
  const { team } = (await response.json()) as { team: Member[] }
  return team
}

export const starters = async (page: Page, id: string) =>
  (await teamOf(page, id)).map(({ championId }) => championId) as [
    number,
    number,
    number,
    number,
    number,
  ]

/** Joue une partie, la fait lire au serveur, puis recharge la page. */
export const playGame = async (
  page: Page,
  riotId: string,
  id: string,
  game: Parameters<typeof world.play>[1],
) => {
  const { matchId } = await world.play(riotId, game)
  await world.readRun(id)
  await page.goto(`/runs/${id}`)
  return matchId
}
