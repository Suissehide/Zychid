import { champion, expect, others, test, unique, world } from '../../support.ts'
import { playGame, starters, startRun, teamOf } from './helpers.ts'

test('premier run : compte Riot, formulaire, tirage, page du run', async ({
  player,
}) => {
  const { page, riotId } = await player('Debut')
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /^Bienvenue/ })).toBeVisible()
  await page.goto('/commencer')
  const draw = page.getByRole('button', { name: 'Tirer mon équipe' })
  await page.getByRole('checkbox', { name: riotId }).uncheck()
  await page.getByRole('checkbox', { name: 'SoloQ' }).uncheck()
  await draw.click()
  await expect(page.getByText('Donne un nom à ton run')).toBeVisible()
  await expect(page.getByText('Choisis au moins un compte')).toBeVisible()
  await expect(page.getByText('Choisis au moins une file')).toBeVisible()

  const id = await startRun(page, 'Premier essai')
  await expect(page.getByText('À toi de jouer')).toBeVisible()
  await expect(page.getByText('Personne', { exact: true })).toBeVisible()
  expect(new Set(await starters(page, id)).size).toBe(5)

  await page.goto('/runs')
  await expect(page.getByText('Premier essai')).toBeVisible()
  await page.goto('/')
  await expect(page.getByText('Ton run en cours')).toBeVisible()
})

test('sans compte Riot, le formulaire envoie en lier un', async ({
  player,
}) => {
  const { page } = await player('Sans', { accounts: [] })
  await page.goto('/commencer')
  await expect(page.getByText('Il te faut un compte Riot')).toBeVisible()
  await page.getByRole('link', { name: 'Lier mon compte' }).click()
  await expect(page).toHaveURL('/lier?retour=%2Fcommencer')
})

test('une victoire, une défaite et un remake', async ({ player }) => {
  const { page, riotId } = await player('Parties')
  const id = await startRun(page, 'Trois parties')
  const [first, second, third] = await starters(page, id)

  await world.play(riotId, {
    championId: first,
    win: true,
    kills: others([]).slice(0, 2),
  })
  await page.getByRole('button', { name: 'Actualiser' }).click()
  await expect(page.getByText('Pas de roulette')).toBeVisible()
  await expect(page.getByText('Victoire, partie 1')).toBeVisible()
  await expect(
    page.getByRole('button', { name: /^Actualiser dans 1:\d\d$/ }),
  ).toBeDisabled()
  const after = await teamOf(page, id)
  expect(after.map(({ loyalty, energy }) => [loyalty, energy])).toEqual([
    [10, 4],
    [9, 5],
    [9, 5],
    [9, 5],
    [9, 5],
  ])

  await world.roulette(id, false)
  await playGame(page, riotId, id, { championId: second, win: false })
  await expect(page.getByText(`${champion(second)} est K.O.`)).toBeVisible()
  await expect(page.getByText('Mort, partie 2')).toBeVisible()
  expect(await teamOf(page, id)).toHaveLength(4)

  await world.roulette(id, false)
  await playGame(page, riotId, id, {
    championId: third,
    win: false,
    remake: true,
  })
  await expect(
    page.getByText('Remake, ignoré').filter({ visible: true }),
  ).toBeVisible()
  expect(await teamOf(page, id)).toHaveLength(4)
})

test('les autres files ne comptent pas', async ({ player }) => {
  const { page, riotId } = await player('Files')
  const id = await startRun(page, 'SoloQ seulement')
  const [first] = await starters(page, id)
  await playGame(page, riotId, id, {
    championId: first,
    win: false,
    queue: 440,
  })
  await expect(page.getByText('Aucune partie', { exact: true })).toBeVisible()
  expect(await teamOf(page, id)).toHaveLength(5)
})

test('hors équipe, une défaite tue un vivant au hasard', async ({ player }) => {
  const { page, riotId } = await player('Hors')
  const id = await startRun(page, 'Hors équipe')
  const team = await starters(page, id)
  const [stranger = 0] = others(team)
  await playGame(page, riotId, id, { championId: stranger, win: true })
  await expect(
    page.getByText(`Victoire avec ${champion(stranger)}`),
  ).toBeVisible()
  expect(await teamOf(page, id)).toHaveLength(5)
  await world.roulette(id, false)
  await playGame(page, riotId, id, { championId: stranger, win: false })
  await expect(page.getByText('Mort, partie 2')).toBeVisible()
  expect(await teamOf(page, id)).toHaveLength(4)
})

test('cinq parties de suite verrouillent un champion, dix sans jouer en chassent quatre', async ({
  player,
}) => {
  const { page, riotId } = await player('Jauges')
  const id = await startRun(page, 'Un seul main')
  const [first] = await starters(page, id)
  for (let game = 1; game <= 5; game += 1) {
    await world.play(riotId, { championId: first, win: true })
  }
  await world.readRun(id)
  await page.reload()
  await expect(
    page.getByText(`${champion(first)} est lock, 2 parties`).first(),
  ).toBeVisible()
  expect((await teamOf(page, id))[0]?.rest).toBe(2)

  const [stranger = 0] = others(await starters(page, id))
  for (let game = 6; game <= 10; game += 1) {
    await world.play(riotId, { championId: stranger, win: true })
  }
  await world.readRun(id)
  await page.reload()
  await expect(page.getByText('Lourdes pertes')).toBeVisible()
  await expect(page.getByText('Loyauté à zéro').first()).toBeVisible()
  expect(await teamOf(page, id)).toHaveLength(1)
  await expect(
    page.getByText('Une défaite et c’est fini.').first(),
  ).toBeVisible()
})

test('la fin d’un run : adieu, stats, partage et nouveau départ', async ({
  player,
  visitor,
  isMobile,
}) => {
  const { page, riotId, name } = await player('Fin')
  const id = await startRun(page, 'Tout perdre')
  const team = await starters(page, id)
  for (const championId of team) {
    await world.play(riotId, { championId, win: false, deaths: 9 })
  }
  await world.readRun(id)
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Adieu Tout perdre' }),
  ).toBeVisible()
  await expect(page.getByText(`GG ${name}, run terminé`)).toBeVisible()
  await expect(page.getByText('Ils sont morts pour toi')).toBeVisible()

  if (!isMobile) {
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Enregistrer l’image' }).click()
    expect((await download).suggestedFilename()).toMatch(/\.png$/)
    await page.getByRole('button', { name: 'Partager' }).click()
    await expect(page.getByText('Lien copié')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      page.url(),
    )
  }
  await page.getByRole('link', { name: 'Voir les stats' }).click()
  await expect(page.getByText('Winrate').first()).toBeVisible()
  // Les kills et les assists de chaque partie se lisent séparément.
  await expect(page.getByText('Kills', { exact: true })).toBeVisible()
  await expect(page.getByText('Assists', { exact: true })).toBeVisible()

  const guest = await visitor()
  await guest.goto(`/runs/${id}`)
  await expect(
    guest.getByRole('heading', { name: 'Adieu Tout perdre' }),
  ).toBeVisible()
  await expect(guest.getByRole('link', { name: 'Recommencer' })).toHaveCount(0)

  await page.goto(`/runs/${id}`)
  await page.getByRole('link', { name: 'Recommencer' }).click()
  await expect(page).toHaveURL('/commencer')
})

test('un run privé reste privé', async ({ player, visitor }) => {
  const { page } = await player('Secret')
  const id = await startRun(page, 'Chut', { isPrivate: true })
  const guest = await visitor()
  const friend = await player('Curieux')
  for (const other of [guest, friend.page]) {
    await other.goto(`/runs/${id}`)
    await expect(other.getByText('Cette page est privée')).toBeVisible()
  }
})

test('Riot en panne : le run le dit, puis se rattrape', async ({ player }) => {
  const { page, riotId } = await player('Panne')
  const id = await startRun(page, 'Riot dort')
  const [first] = await starters(page, id)
  await world.play(riotId, { championId: first, win: true })
  await world.riotDown(riotId, true)
  await page.getByRole('button', { name: 'Actualiser' }).click()
  await expect(page.getByText(/^Riot ne répond pas/)).toBeVisible()
  await world.riotDown(riotId, false)
  await world.readRun(id)
  await page.reload()
  await expect(page.getByText('Pas de roulette')).toBeVisible()
  await expect(page.getByText(/^À jour/)).toBeVisible()
})

test('cinq runs en cours au maximum', async ({ player }) => {
  const { page } = await player('Trop')
  for (let run = 1; run <= 5; run += 1) {
    await startRun(page, unique('Run'))
  }
  await page.goto('/commencer')
  await page.getByLabel('Nom du run').fill('Le sixième')
  await page.getByRole('button', { name: 'Tirer mon équipe' }).click()
  await expect(page.getByText('Cinq runs en cours')).toBeVisible()
})

test('un compte engagé dans un run ne se retire pas', async ({ player }) => {
  const { page, name } = await player('Engage')
  await startRun(page, 'Retenu')
  await page.goto('/compte')
  await page.getByRole('button', { name: `Retirer ${name}` }).click()
  await expect(
    page.getByRole('dialog', { name: `Impossible de retirer ${name}` }),
  ).toContainText('Retenu')
})
