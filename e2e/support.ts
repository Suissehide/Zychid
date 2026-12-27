import { type Browser, test as base, expect, type Page } from '@playwright/test'

import { CHAMPIONS } from '../back/src/test/browser/champions.ts'

const API = 'http://127.0.0.1:3031/test'
let count = 0
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)

export interface Rank {
  tier: string
  division: string
  leaguePoints: number
}

/** Une adresse par personne : les limites de débit du serveur restent actives. */
const freshIp = () => {
  count += 1
  return `10.${process.pid % 250}.${count >> 8}.${count & 255}`
}

const post = async <T = unknown>(path: string, body: object = {}) => {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': freshIp(),
    },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    throw new Error(`${path} a répondu ${response.status}`)
  }
  return response.json() as Promise<T>
}

/** Ce que le monde extérieur fait pendant le test. */
export const world = {
  invite: async () => (await post<{ code: string }>('/invites')).code,
  /** Le lien reçu par e-mail. */
  mailedLink: async (to: string) => {
    const { text } = await post<{ text: string }>('/mail', { to })
    return text.match(/https?:\S+/)?.[0] ?? ''
  },
  setIcon: (riotId: string) => post('/icon', { riotId }),
  rank: (riotId: string, rank: Rank | null) => post('/riot', { riotId, rank }),
  flexRank: (riotId: string, flexRank: Rank | null) =>
    post('/riot', { riotId, flexRank }),
  tftRank: (riotId: string, tftRank: Rank | null) =>
    post('/riot', { riotId, tftRank }),
  riotDown: (riotId: string, isDown: boolean) =>
    post('/riot', { riotId, isDown }),
  play: (
    riotId: string,
    game: {
      championId: number
      win: boolean
      queue?: number
      remake?: boolean
      kills?: number[]
      assists?: number[]
      deaths?: number
      /** Ses coéquipiers. */
      mates?: string[]
    },
  ) => post<{ matchId: string }>('/games', { riotId, ...game }),
  /** Une partie TFT, avec la place de chaque joueur. */
  playTft: (
    players: { riotId: string; placement: number; trait?: string }[],
    set?: number,
  ) => post<{ matchId: string }>('/tft-games', { players, set }),
  /** Un live sur ce jeu ; sans jeu, le joueur est hors ligne. */
  stream: (
    { id, login }: { id: string; login: string },
    game: 'lol' | 'tft' | null,
    more: { title?: string; viewers?: number; thumbnail?: string } = {},
  ) => post('/twitch', { userId: id, login, game, ...more }),
  readRun: (id: string) => post(`/runs/${id}/read`),
  roulette: (id: string, isOn: boolean) =>
    post(`/runs/${id}/roulette`, { isOn }),
  readChallenge: (id: string) => post(`/challenges/${id}/read`),
  /** Les titres des messages reçus par un salon Discord. */
  salon: async (webhook: string) =>
    (
      await post<{ messages: { title: string }[] }>('/discord', { webhook })
    ).messages.map(({ title }) => title),
  deleteSalon: (webhook: string) =>
    post('/discord', { webhook, isDeleted: true }),
  /** L'envoi automatique, comme s'il était cette heure-là. */
  announce: (at: Date) => post('/announce', { at: at.toISOString() }),
  /** Le joueur n'est pas revenu sur l'accueil depuis tout ce temps. */
  absence: (userId: string, hours: number) =>
    post('/absence', { userId, hours }),
  ageChallenge: (id: string, days: number) =>
    post(`/challenges/${id}/age`, { days }),
}

const { champions } = CHAMPIONS
export const champion = (id: number) =>
  champions.find((one) => one.id === id)?.fr ?? `?${id}`
/** Des champions qui ne sont pas dans la liste donnée. */
export const others = (known: number[]) =>
  champions.map(({ id }) => id).filter((id) => !known.includes(id))

/** Un pseudo libre, court : 16 caractères au plus. */
export const unique = (name: string) => {
  count += 1
  return `${name}${process.pid % 10_000}x${count}`
}

const newPage = async (browser: Browser, errors: string[]) => {
  const context = await browser.newContext({
    extraHTTPHeaders: { 'x-forwarded-for': freshIp() },
  })
  // Aucun appel à Internet : les images de Riot sont remplacées.
  await context.route('https://ddragon.leagueoflegends.com/**', (route) =>
    route.fulfill({
      contentType: 'image/png',
      headers: { 'access-control-allow-origin': '*' },
      body: PIXEL,
    }),
  )
  await context.route('https://www.twitch.tv/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Twitch</title>' }),
  )
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  return page
}

export interface Someone {
  page: Page
  id: string
  name: string
  /** Son premier compte Riot. */
  riotId: string
}

export const test = base.extend<{
  errors: string[]
  /** Un visiteur, pas connecté. */
  visitor: () => Promise<Page>
  /** Un joueur déjà inscrit et connecté, avec un compte Riot par défaut. */
  player: (
    name: string,
    options?: { accounts?: string[]; rank?: Rank },
  ) => Promise<Someone>
}>({
  // biome-ignore lint/correctness/noEmptyPattern: imposé par Playwright.
  errors: async ({}, use) => {
    const errors: string[] = []
    await use(errors)
    expect(errors, 'erreurs JavaScript dans la page').toEqual([])
  },
  visitor: async ({ browser, errors }, use) => {
    await use(() => newPage(browser, errors))
  },
  player: async ({ browser, errors, baseURL }, use) => {
    await use(async (label, { accounts, rank } = {}) => {
      const name = unique(label)
      const riotIds = accounts ?? [`${name}#EUW`]
      const riotId = riotIds[0] ?? ''
      if (rank) {
        await world.rank(riotId, rank)
      }
      const { id, cookie, token } = await post<{
        id: string
        cookie: string
        token: string
      }>('/players', { name, accounts: riotIds })
      const page = await newPage(browser, errors)
      await page
        .context()
        .addCookies([{ name: cookie, value: token, url: baseURL }])
      return { page, id, name, riotId }
    })
  },
})

/** La fausse page de Discord ou de Google. */
export const authorize = async (page: Page, name: string) => {
  await page.getByLabel('Pseudo').fill(name)
  await page.getByRole('button', { name: 'Autoriser' }).click()
}

/** Passe par l'écran « Lier un compte », jusqu'au bout. */
export const linkAccount = async (page: Page, riotId: string) => {
  await page.getByLabel('Riot ID').fill(riotId)
  await page.getByRole('button', { name: 'Continuer' }).click()
  await expect(
    page.getByRole('heading', { name: 'Change ton icône' }),
  ).toBeVisible()
  await world.setIcon(riotId)
  await page.getByRole('button', { name: 'Vérifier' }).click()
  await expect(page.getByRole('heading', { name: 'Compte lié' })).toBeVisible()
}

/** Le menu du compte, ou celui du téléphone. */
export const openMenu = async (page: Page, name: string, isMobile: boolean) => {
  await page
    .getByRole('button', { name: isMobile ? 'Ouvrir le menu' : name })
    .click()
}

/** Le nom le plus large qu'un formulaire accepte. */
export const wide = (length: number) => 'W'.repeat(length)

/** Rien ne dépasse à droite : ni sur cet écran, ni sur une tablette en paysage. */
export const expectFits = async (page: Page, path: string) => {
  const screen = page.viewportSize() ?? { width: 1280, height: 720 }
  for (const width of screen.width < 1024 ? [screen.width] : [1024, 1280]) {
    await page.setViewportSize({ ...screen, width })
    await page.goto(path)
    await expect(page.getByRole('heading').first()).toBeVisible()
    const wider = await page.evaluate(async () => {
      await document.fonts.ready
      return document.documentElement.scrollWidth <= innerWidth
        ? []
        : [...document.querySelectorAll('main *')]
            .filter((one) => one.getBoundingClientRect().right > innerWidth)
            .slice(0, 8)
            .map((one) => `${one.tagName} ${one.className}`)
    })
    expect.soft(wider, `${path} déborde en ${width}`).toEqual([])
  }
}

/** Une carte à choix : la case est cachée, c'est la carte qui se touche. */
export const choose = async (page: Page, title: string) => {
  const card = page.locator('label').filter({
    has: page.getByRole('radio'),
    hasText: new RegExp(`^${title}`),
  })
  await card.click()
  await expect(card.getByRole('radio')).toBeChecked()
}

export const menuItem = (page: Page, label: string, isMobile: boolean) =>
  isMobile
    ? page
        .getByRole('link', { name: label, exact: true })
        .or(page.getByRole('button', { name: label, exact: true }))
    : page.getByRole('menuitem', { name: label })

export { expect }
