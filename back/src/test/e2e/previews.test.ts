import { execFileSync } from 'node:child_process'

import { loadConfig } from '../../main/application/config'
import { createProfiles } from '../../main/domain/elorace/profiles'
import { startRun } from '../../main/domain/nuzlol/engine'
import { createPrisma } from '../../main/infra/orm/prisma'
import { buildServer } from '../../main/interfaces/http/server'

const databaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://zychid:zychid@127.0.0.1:5471/zychid_test'
if (!new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL doit nommer une base en _test')
}

const DAY = 24 * 3_600_000
const inDays = (days: number) => new Date(Date.now() + days * DAY)
const SPLASH = 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash'

const prisma = createPrisma(databaseUrl)
const champions = () =>
  Promise.resolve({
    version: '1',
    champions: [
      { id: 9, key: 'Fiddlesticks', fr: 'Fiddlesticks', en: 'Fiddlesticks' },
      ...[1, 2, 3, 4].map((id) => ({
        id,
        key: `C${id}`,
        fr: `C${id}`,
        en: `C${id}`,
      })),
    ],
  })
let app: Awaited<ReturnType<typeof buildServer>>
let ownerId: string

/** Les balises lues par un robot, sans compte. */
const preview = async (path: string, site = 'elorace') => {
  const response = await app.inject({
    url: `/api/apercu${path}`,
    headers: { host: `${site}.test` },
  })
  const tag = (name: string) =>
    response.body.match(`property="og:${name}" content="([^"]*)"`)?.[1]
  return {
    status: response.statusCode,
    title: tag('title'),
    text: tag('description') ?? '',
    image: tag('image'),
    url: tag('url'),
  }
}

const newChallenge = (over: object = {}) =>
  prisma.challenge.create({
    data: {
      name: 'La <grande> "course"',
      startsAt: inDays(-5),
      endsAt: inDays(5),
      maxGames: 100,
      rankBy: 'final',
      isPublic: true,
      inviteCode: `code-${Math.random()}`,
      inviteExpiresAt: inDays(5),
      ownerId,
      ...over,
    },
  })

const newRun = (over: object = {}) =>
  prisma.run.create({
    data: {
      name: 'Zen',
      userId: ownerId,
      isPublic: true,
      queues: [420],
      captureOn: 'kills',
      // Le premier tiré est Fiddlesticks.
      state: startRun([9, 1, 2, 3, 4], () => 0) as object,
      starters: [9, 1, 2, 3, 4],
      ...over,
    },
  })

beforeAll(async () => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'pipe',
  })
  await prisma.$executeRaw`TRUNCATE "User", "Invite" CASCADE`
  const config = loadConfig({
    DATABASE_URL: databaseUrl,
    SITE_ORIGINS: 'https://nuzlol.test,https://elorace.test',
  })
  app = await buildServer({
    config,
    prisma,
    oauth: {},
    discord: { check: jest.fn(), send: jest.fn() },
    champions,
    tft: () => Promise.reject(new Error('pas dans ce test')),
    items: () => Promise.resolve([]),
    profiles: createProfiles(prisma, undefined, () => undefined),
  })
  const owner = await prisma.user.create({ data: { displayName: 'Nyxelle' } })
  ownerId = owner.id
})

afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

test('un défi public donne son nom, son état et ses dates', async () => {
  const { id } = await newChallenge()
  const found = await preview(`/defis/${id}`)
  expect(found).toMatchObject({
    status: 200,
    title: 'La &lt;grande&gt; &quot;course&quot;',
    image: 'https://elorace.test/apercu.jpg',
    url: `https://elorace.test/defis/${id}`,
  })
  expect(found.text).toMatch(/^Défi LoL en cours, jusqu’au /)

  const later = await newChallenge({ startsAt: inDays(2), game: 'tft' })
  expect((await preview(`/defis/${later.id}`)).text).toMatch(/^Défi TFT, du /)
})

test('un défi en cours met son premier à l’affiche', async () => {
  const { id } = await newChallenge({ name: 'Mené', rankBy: 'final' })
  const account = await prisma.riotAccount.create({
    data: {
      gameName: 'Nyxelle',
      tagLine: 'EUW',
      region: 'euw1',
      puuid: 'p-nyxelle',
      userId: ownerId,
    },
  })
  await prisma.participant.create({
    data: {
      challengeId: id,
      userId: ownerId,
      joinedAt: inDays(-5),
      accounts: { create: { accountId: account.id } },
    },
  })
  await prisma.rankReading.create({
    data: {
      accountId: account.id,
      at: inDays(-1),
      tier: 'GOLD',
      division: 'II',
      leaguePoints: 40,
    },
  })
  await prisma.rankedGame.create({
    data: {
      accountId: account.id,
      matchId: 'EUW1_1',
      championId: 9,
      win: true,
      kills: 1,
      deaths: 1,
      assists: 1,
      cs: 100,
      vision: 10,
      teamId: 100,
      remake: false,
      duration: 1800,
      startedAt: inDays(-2),
      endedAt: inDays(-1.9),
    },
  })
  const found = await preview(`/defis/${id}`)
  expect(found.text).toMatch(/^1re place : Nyxelle, Or II, 40 LP\. /)
  expect(found.text).toMatch(/ 1 joueur\.$/)
  expect(found.image).toBe(`${SPLASH}/FiddleSticks_0.jpg`)
})

test('privé ou introuvable : l’aperçu du site, rien de plus', async () => {
  const secret = await newChallenge({ isPublic: false, name: 'Secret' })
  const run = await newRun({ isPublic: false, name: 'Secret' })
  for (const path of [
    '/',
    `/defis/${secret.id}`,
    `/runs/${run.id}`,
    '/defis/pas-un-id',
    '/i/inconnu',
    '/constructor/x',
  ]) {
    expect(await preview(path)).toMatchObject({
      status: 200,
      title: 'Elorace',
      image: 'https://elorace.test/apercu.jpg',
    })
  }
  expect((await preview('/', 'nuzlol')).title).toBe('Nuzlol')
})

test('une invitation dit qui invite, même pour un défi privé', async () => {
  const open = await newChallenge({ isPublic: false, name: 'Entre nous' })
  expect((await preview(`/i/${open.inviteCode}`)).title).toBe(
    'Nyxelle t’invite : Entre nous',
  )
  const old = await newChallenge({ inviteExpiresAt: inDays(-1) })
  expect((await preview(`/i/${old.inviteCode}`)).title).toBe(
    'Cette invitation a expiré',
  )
})

test('un run et un groupe, dans la langue de leur propriétaire', async () => {
  const group = await prisma.group.create({
    data: {
      name: 'Les copains',
      isPrivate: false,
      inviteCode: 'copains',
      inviteExpiresAt: inDays(5),
      ownerId,
      members: { create: { userId: ownerId } },
    },
  })
  const run = await newRun({ groupId: group.id })
  expect(await preview(`/runs/${run.id}`, 'nuzlol')).toMatchObject({
    title: 'Zen',
    text: 'Run de Nyxelle, en cours. 0 victoire, 0 capture. 5 champions en vie.',
    image: `${SPLASH}/FiddleSticks_0.jpg`,
  })
  await prisma.user.update({ where: { id: ownerId }, data: { locale: 'en' } })
  expect(await preview(`/groupes/${group.id}`, 'nuzlol')).toMatchObject({
    title: 'Les copains',
    text: 'Nyxelle’s Nuzlol group. 1 player. Nyxelle leads with 0 wins.',
  })
  expect((await preview('/i/copains', 'nuzlol')).title).toBe(
    'Nyxelle invites you: Les copains',
  )
})
