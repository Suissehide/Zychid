import { execFileSync } from 'node:child_process'

import { loadConfig } from '../../main/application/config'
import { createProfiles } from '../../main/domain/elorace/profiles'
import { openSession } from '../../main/domain/sessions'
import { createPrisma } from '../../main/infra/orm/prisma'
import { SESSION } from '../../main/interfaces/http/cookies'
import { buildServer } from '../../main/interfaces/http/server'
import { createFakeRiot, type Play } from '../browser/riot'

const databaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://zychid:zychid@127.0.0.1:5471/zychid_test'
if (!new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL doit nommer une base en _test')
}
const SITE = 'https://elorace.test'
const RIOT_ID = 'Zelkyn#EUW'
const GAREN = 86
const DARIUS = 122
const prisma = createPrisma(databaseUrl)
let riot: ReturnType<typeof createFakeRiot>
let profiles: ReturnType<typeof createProfiles>
let app: Awaited<ReturnType<typeof buildServer>>

const player = async (...riotIds: string[]) => {
  const user = await prisma.user.create({
    data: {
      displayName: 'Zelkyn',
      accounts: {
        create: riotIds.map((riotId) => {
          const [gameName = '', tagLine = ''] = riotId.split('#')
          const puuid = riotId.toLowerCase()
          return { gameName, tagLine, region: 'euw1', puuid }
        }),
      },
    },
    include: { accounts: { orderBy: { gameName: 'asc' } } },
  })
  const token = await openSession(prisma, user.id)
  return { ...user, cookies: { [`__Host-${SESSION}`]: token } }
}
type Method = 'GET' | 'POST' | 'PATCH'
const call = async (
  url: string,
  method: Method = 'GET',
  who?: Awaited<ReturnType<typeof player>>,
  payload?: object,
) => {
  const response = await app.inject({
    method,
    url: `/api${url}`,
    headers: { host: 'elorace.test', origin: SITE },
    cookies: who?.cookies,
    ...(payload && { payload }),
  })
  return {
    status: response.statusCode,
    body: response.body ? response.json() : null,
  }
}
const play = (game: Partial<Play> = {}) =>
  riot.play(RIOT_ID, { championId: GAREN, win: true, ...game })
const readAll = () => profiles.readAll()

beforeAll(() => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
}, 60_000)

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE "User", "Invite", "LolMatch" CASCADE`
  riot = createFakeRiot()
  profiles = createProfiles(prisma, riot.elorace, () => undefined, 0)
  app = await buildServer({
    config: loadConfig({ DATABASE_URL: databaseUrl, SITE_ORIGINS: SITE }),
    prisma,
    oauth: {},
    profiles,
    discord: {
      check: () => Promise.resolve(false),
      send: () => Promise.resolve(false),
    },
    champions: () => Promise.reject(new Error('inutile ici')),
    tft: () => Promise.reject(new Error('inutile ici')),
    items: () => Promise.reject(new Error('inutile ici')),
  })
})
afterEach(async () => {
  // La lecture lancée par une visite finit avant la base.
  await readAll()
  await app.close()
})
afterAll(() => prisma.$disconnect())

/** Ouvre la page, attend la lecture qu'elle lance, puis la rouvre. */
const openLol = async (id: string) => {
  await call(`/profiles/${id}/lol`)
  await readAll()
  return (await call(`/profiles/${id}/lol`)).body
}

test('la première visite lit toute la saison, puis montre le détail', async () => {
  const { accounts } = await player(RIOT_ID)
  const id = accounts[0]?.id ?? ''
  Object.assign(riot.get(RIOT_ID), {
    rank: { tier: 'GOLD', division: 'II', leaguePoints: 80 },
    flexRank: { tier: 'SILVER', division: 'I', leaguePoints: 40 },
  })
  const mates = ['mira', 'sacha', 'tom', 'ines']
  play({ kills: [DARIUS, DARIUS], assists: [DARIUS], mates })
  play({ queue: 440, win: false, mates })
  // Arena : lue, mais pas montrée.
  play({ queue: 1700 })
  const first = await call(`/profiles/${id}/lol`)
  expect(first.body).toMatchObject({ readAt: null, games: [] })
  expect(first.body.reading).not.toBeNull()

  await readAll()
  const { body } = await call(`/profiles/${id}/lol`)
  expect(body).toMatchObject({
    reading: null,
    readFailed: false,
    leagues: {
      main: { tier: 'GOLD', wins: 1, losses: 0 },
      flex: { tier: 'SILVER', wins: 0, losses: 1 },
    },
    best: { tier: 'GOLD', leaguePoints: 80 },
    games: [
      { queue: 'flex', win: false },
      { queue: 'solo', win: true, role: 'TOP', foe: DARIUS, kills: 2 },
    ],
  })
  expect(body.mates[0]).toMatchObject({ games: 2, wins: 1 })
  expect(JSON.stringify(body)).not.toContain('elorace:')

  const { matchId } = body.games[1]
  const { body: matches } = await call(
    `/profiles/${id}/lol/matches?ids=${matchId}`,
  )
  expect(matches).toHaveLength(1)
  expect(matches[0].players).toHaveLength(6)
  expect(matches[0].players[0].puuid).toBeUndefined()
})

test('les rangs se notent même si personne n’ouvre le profil', async () => {
  const { accounts } = await player(RIOT_ID)
  const account = riot.get(RIOT_ID)
  account.rank = { tier: 'GOLD', division: 'II', leaguePoints: 50 }
  await readAll()
  play()
  account.rank = { ...account.rank, leaguePoints: 73 }
  await readAll()
  const { body } = await call(`/profiles/${accounts[0]?.id}/lol`)
  expect(body.curve).toMatchObject([{ leaguePoints: 50 }, { leaguePoints: 73 }])
})

test('une partie jouée entre deux relevés donne ses LP, par file', async () => {
  const { accounts } = await player(RIOT_ID)
  const id = accounts[0]?.id ?? ''
  const account = riot.get(RIOT_ID)
  account.rank = { tier: 'GOLD', division: 'II', leaguePoints: 50 }
  account.flexRank = { tier: 'SILVER', division: 'I', leaguePoints: 90 }
  await openLol(id)
  play()
  account.rank = { ...account.rank, leaguePoints: 73 }
  await readAll()
  play({ queue: 440, win: false })
  account.flexRank = { ...account.flexRank, leaguePoints: 72 }
  await readAll()
  const { body } = await call(`/profiles/${id}/lol`)
  expect(body.games).toMatchObject([
    { queue: 'flex', lp: -18 },
    { queue: 'solo', lp: 23 },
  ])
  expect(body.curve.length).toBeGreaterThanOrEqual(2)
})

test('Riot en panne : les anciennes stats restent, et la lecture reprend', async () => {
  const { accounts } = await player(RIOT_ID)
  const id = accounts[0]?.id ?? ''
  play()
  await openLol(id)
  riot.get(RIOT_ID).isDown = true
  await readAll()
  const { body } = await call(`/profiles/${id}/lol`)
  expect(body).toMatchObject({ readFailed: true, games: [{ win: true }] })
  expect(body.readAt).not.toBeNull()
  riot.get(RIOT_ID).isDown = false
  await readAll()
  expect((await call(`/profiles/${id}/lol`)).body.readFailed).toBe(false)
})

test('deux amis de la même partie la font lire une seule fois', async () => {
  const { accounts } = await player(RIOT_ID, 'Mira#EUW')
  const matchId = play({ mates: ['mira#euw'] })
  riot.get('Mira#EUW').games.push(...riot.get(RIOT_ID).games)
  const match = jest.spyOn(riot.elorace.lol, 'match')
  await readAll()
  for (const { id } of accounts) {
    const { body } = await call(`/profiles/${id}/lol`)
    expect(body.games).toMatchObject([{ matchId }])
  }
  expect(match).toHaveBeenCalledTimes(1)
})

test('actualiser demande une session et attend deux minutes', async () => {
  const me = await player(RIOT_ID)
  const id = me.accounts[0]?.id ?? ''
  await openLol(id)
  const url = `/profiles/${id}/lol/refresh`
  expect((await call(url, 'POST')).status).toBe(401)
  const leagues = jest.spyOn(riot.elorace.lol, 'leagues')
  expect((await call(url, 'POST', me)).status).toBe(202)
  expect(leagues).not.toHaveBeenCalled()
  await prisma.profile.updateMany({
    data: { triedAt: new Date(Date.now() - 121_000) },
  })
  await call(url, 'POST', me)
  await profiles.read('lol', me.accounts[0] as never)
  expect(leagues).toHaveBeenCalledTimes(1)
})

test('un compte caché ne se voit que par son joueur', async () => {
  const me = await player('Autre#EUW', RIOT_ID)
  const [other, main] = me.accounts
  const hide = `/profiles/${other?.id}`
  const stranger = await player('Mira#EUW')
  expect((await call(hide, 'PATCH', stranger, { isHidden: true })).status).toBe(
    404,
  )
  expect((await call(hide, 'PATCH', me, { isHidden: true })).status).toBe(204)
  expect((await call(`/players/${me.id}`)).body).toMatchObject({
    hidden: 1,
    isMe: false,
    accounts: [{ id: main?.id }],
  })
  expect((await call(`/profiles/${other?.id}/lol`)).status).toBe(403)
  expect((await call(`/profiles/${other?.id}/lol/matches?ids=x`)).status).toBe(
    403,
  )
  const mine = await call(`/players/${me.id}`, 'GET', me)
  expect(mine.body.accounts).toHaveLength(2)
  expect((await call(`/profiles/${other?.id}/lol`, 'GET', me)).status).toBe(200)
})

test('TFT ne garde que le set en cours et la file classée', async () => {
  const { accounts } = await player(RIOT_ID)
  const id = accounts[0]?.id ?? ''
  riot.get(RIOT_ID).tftRank = { tier: 'GOLD', division: 'I', leaguePoints: 72 }
  const at = (placement: number) => [{ riotId: RIOT_ID, placement }]
  riot.playTft({ set: 18, players: at(8) })
  riot.playTft({ set: 19, players: at(2) })
  riot.playTft({ set: 19, players: at(5), queue: 1090 })
  await call(`/profiles/${id}/tft`)
  await readAll()
  const { body } = await call(`/profiles/${id}/tft`)
  expect(body).toMatchObject({
    leagues: { main: { tier: 'GOLD', leaguePoints: 72 } },
    games: [{ placement: 2, set: 19, win: true }],
  })
})
