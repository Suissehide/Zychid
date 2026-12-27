import type { Page } from '@playwright/test'

import {
  champion,
  expect,
  expectFits,
  openMenu,
  test,
  unique,
  world,
} from '../../support.ts'
import { createChallenge, join, ranking, startNow } from './helpers.ts'

const GAREN = 86
const DARIUS = 122
const gold = { tier: 'GOLD', division: 'II', leaguePoints: 80 }
const silver = { tier: 'SILVER', division: 'I', leaguePoints: 40 }

/** Les cartes des comptes, en haut de la page. */
const accounts = (page: Page) =>
  page.getByRole('navigation', { name: 'Comptes Riot' })

test('chaque compte a ses stats LoL et TFT, sur la même page', async ({
  player,
  isMobile,
}) => {
  const main = `${unique('Jour')}#EUW`
  const second = `${unique('Soir')}#1234`
  await world.flexRank(main, silver)
  await world.tftRank(main, gold)
  const mates = ['mira', 'sacha', 'tom', 'ines']
  for (let turn = 0; turn < 3; turn += 1) {
    await world.play(main, {
      championId: GAREN,
      win: true,
      kills: [DARIUS, DARIUS],
      mates,
    })
  }
  await world.play(main, { championId: GAREN, win: false, queue: 440, mates })
  await world.playTft([{ riotId: main, placement: 2 }])
  const { page, id, name } = await player('Profil', {
    accounts: [main, second],
    rank: gold,
  })

  await page.goto('/defis')
  await openMenu(page, name, isMobile)
  await page
    .getByRole(isMobile ? 'link' : 'menuitem', { name: 'Mon profil' })
    .click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(main)
  await expect(page).toHaveURL(`/joueurs/${id}`)
  await expect(
    page.getByText('3 victoires, 0 défaite', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText('Le plus haut : Or II, 80 LP')).toBeVisible()
  await expect(page.getByText('4 dernières parties')).toBeVisible()
  await expect(page.getByText('On vient de commencer')).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Joue souvent avec' }),
  ).toBeVisible()
  await expect(page.getByText('mira', { exact: true }).last()).toBeVisible()

  const game = page.getByRole('button', { name: /^Détail de la partie/ })
  await expect(game).toHaveCount(4)
  await page.getByRole('button', { name: 'Flex' }).click()
  await expect(game).toHaveCount(1)
  await page.getByRole('button', { name: 'Normales' }).click()
  await expect(page.getByText('Zéro partie en Normale')).toBeVisible()
  await page.getByRole('button', { name: 'Voir toutes les files' }).click()
  await game.last().click()
  await expect(page.getByRole('table', { name: 'Son équipe' })).toContainText(
    '21,3 k',
  )
  await expect(page.getByRole('table', { name: 'En face' })).toContainText(
    'Adversaire',
  )

  await page.getByRole('link', { name: 'Champions', exact: true }).click()
  await expect(page.getByRole('table')).toContainText(champion(GAREN))
  const beaten = page.locator('section', { hasText: 'Il les mange' })
  await expect(beaten).toContainText(champion(DARIUS))
  await expect(beaten).toContainText('3 parties')

  // Changer de jeu garde le compte, changer de compte garde le jeu.
  await page.getByRole('link', { name: 'TFT', exact: true }).click()
  await expect(page.getByText('Traits joués')).toBeVisible()
  await page.getByRole('link', { name: 'Résumé' }).click()
  await expect(page.getByText('top 4 sur 1')).toBeVisible()
  await accounts(page).getByRole('link', { name: second }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(second)
  await expect(page.getByText('Zéro partie')).toBeVisible()
  await page.getByRole('link', { name: 'Valorant' }).click()
  await expect(page.getByText('Bientôt')).toBeVisible()

  for (const search of [
    '',
    '?onglet=champions',
    '?onglet=parties',
    '?jeu=tft',
    '?jeu=tft&onglet=champions',
    '?jeu=valorant',
  ]) {
    await expectFits(page, `/joueurs/${id}${search}`)
  }
})

test('le joueur choisit quels comptes se voient', async ({
  player,
  visitor,
}) => {
  const main = `${unique('Montre')}#EUW`
  const second = `${unique('Cache')}#EUW`
  const { page, id, name } = await player('Discret', {
    accounts: [main, second],
    rank: gold,
  })
  await page.goto(`/joueurs/${id}`)
  await accounts(page).getByRole('link', { name: second }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(second)
  await page.getByRole('button', { name: 'Cacher ce compte' }).click()
  await expect(accounts(page).getByText('toi seul le vois')).toBeVisible()

  const guest = await visitor()
  await guest.goto(`/joueurs/${id}`)
  await expect(guest.getByRole('heading', { level: 1 })).toHaveText(main)
  await expect(guest.getByText('1 compte caché')).toBeVisible()
  await expect(guest.getByText(`${name} choisit quels comptes`)).toBeVisible()
  await expect(guest.getByText(second)).toHaveCount(0)
  await expect(guest.getByRole('button', { name: 'Actualiser' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Montrer ce compte' }).click()
  await expect(page.getByText('Compte visible sur ton profil')).toBeVisible()
  await guest.reload()
  await expect(
    accounts(guest).getByRole('link', { name: second }),
  ).toBeVisible()
})

test('Riot en panne : le profil le dit et garde ce qu’il sait', async ({
  player,
}) => {
  const riotId = `${unique('Panne')}#EUW`
  await world.riotDown(riotId, true)
  const { page, id } = await player('Panne', { accounts: [riotId] })
  await page.goto(`/joueurs/${id}`)
  await expect(page.getByRole('alert')).toContainText('Riot ne répond pas')
})

test('du classement d’un défi au profil du compte engagé', async ({
  player,
  isMobile,
}) => {
  const owner = await player('Depart')
  const friend = await player('Arrivee', { rank: gold })
  const { page } = owner
  const { id, link } = await createChallenge(page, 'Vers le profil')
  await join(friend.page, link)
  await startNow(id)
  await world.readChallenge(id)
  await page.goto(`/defis/${id}`)
  const row = ranking(page, isMobile).filter({ hasText: friend.name })
  if (isMobile) {
    await row.locator('summary').click()
    await row.getByRole('link', { name: 'Voir tout son profil' }).click()
  } else {
    await row.getByRole('link', { name: friend.name }).click()
    await page
      .getByRole('dialog')
      .getByRole('link', { name: 'Voir tout son profil' })
      .click()
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    friend.riotId,
  )
  await expect(page.getByText(`Profil de ${friend.name}`)).toBeVisible()
})
