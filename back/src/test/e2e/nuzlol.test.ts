import { execFileSync } from 'node:child_process'
import { RiotError } from '@zychid/riot/client'

import { loadConfig } from '../../main/application/config'
import { createProfiles } from '../../main/domain/elorace/profiles'
import type { RunState } from '../../main/domain/nuzlol/engine'
import { saveGame } from '../../main/domain/nuzlol/runs'
import { openSession } from '../../main/domain/sessions'
import { createPrisma } from '../../main/infra/orm/prisma'
import { buildServer } from '../../main/interfaces/http/server'

const databaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://zychid:zychid@127.0.0.1:5471/zychid_test'
if (!new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL doit nommer une base en _test')
}

const SITE = 'https://nuzlol.test'
const prisma = createPrisma(databaseUrl)

const riot = {
  account: jest.fn(),
  summoner: jest.fn(),
  leagues: jest.fn(),
  matchIds: jest.fn(),
  allMatchIds: jest.fn(),
  match: jest.fn(),
  timeline: jest.fn(),
  tftLeagues: jest.fn(),
  tftMatchIds: jest.fn(),
  tftMatch: jest.fn(),
}
const champions = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  key: `C${i + 1}`,
  fr: `C${i + 1}`,
  en: `C${i + 1}`,
}))
const discord = {
  check: () => Promise.resolve(false),
  send: () => Promise.resolve(false),
}
let app: Awaited<ReturnType<typeof buildServer>>

const player = async (displayName: string) => {
  const user = await prisma.user.create({
    data: {
      displayName,
      identities: { create: { provider: 'discord', subject: displayName } },
    },
  })
  const token = await openSession(prisma, user.id)
  const call = async (
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    payload?: object,
  ) => {
    const response = await app.inject({
      method,
      url: `/api${url}`,
      payload,
      cookies: { '__Host-zychid-session': token },
      headers: { host: 'nuzlol.test', origin: SITE },
    })
    return {
      status: response.statusCode,
      body: response.body ? response.json() : null,
    }
  }
  return { id: user.id, call }
}
type Player = Awaited<ReturnType<typeof player>>

const visitor = async (url: string) => {
  const response = await app.inject({
    url: `/api${url}`,
    headers: { host: 'nuzlol.test' },
  })
  return { status: response.statusCode, body: response.json() }
}

const account = (userId: string, name: string) =>
  prisma.riotAccount.create({
    data: {
      userId,
      gameName: name,
      tagLine: 'EUW',
      region: 'euw1',
      puuid: `p-${name}`,
    },
  })

const newRun = async (owner: Player, over: object = {}) => {
  const { id } = await account(owner.id, `compte${Math.random()}`)
  return owner.call('POST', '/runs', {
    name: 'Noël',
    accountIds: [id],
    queues: [420],
    captureOn: 'kills',
    isPublic: true,
    ...over,
  })
}

const target = { gameName: 'Léo', tagLine: 'EUW', region: 'euw1' }

beforeAll(async () => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
  app = await buildServer({
    config: loadConfig({ DATABASE_URL: databaseUrl, SITE_ORIGINS: SITE }),
    prisma,
    oauth: {},
    riot,
    discord,
    champions: () => Promise.resolve({ version: '1', champions }),
    tft: () => Promise.reject(new Error('inutile ici')),
    items: () => Promise.reject(new Error('inutile ici')),
    profiles: createProfiles(prisma, undefined, () => undefined),
  })
}, 60_000)

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE "User", "Invite" CASCADE`
  for (const mock of Object.values(riot)) {
    mock.mockReset()
  }
  riot.account.mockResolvedValue({
    puuid: 'p-leo',
    gameName: 'Léo',
    tagLine: 'EUW',
  })
  riot.summoner.mockResolvedValue({ puuid: 'p-leo', profileIconId: 500 })
  riot.leagues.mockResolvedValue([])
})
afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

describe('compte Riot', () => {
  const link = async (who: Player) => {
    const { body } = await who.call('POST', '/riot/claim', target)
    riot.summoner.mockResolvedValue({
      puuid: 'p-leo',
      profileIconId: body.iconId,
    })
    return who.call('POST', '/riot/claim/verify')
  }

  test('lié quand l’icône demandée est affichée', async () => {
    const leo = await player('leo')
    const claim = await leo.call('POST', '/riot/claim', target)
    expect(claim.body.iconId).not.toBe(claim.body.currentIconId)
    expect(claim.body.puuid).toBeUndefined()
    const early = await leo.call('POST', '/riot/claim/verify')
    expect(early).toMatchObject({ status: 409, body: { error: 'icone' } })
    expect((await link(leo)).status).toBe(200)
    expect((await leo.call('GET', '/riot/accounts')).body).toHaveLength(1)
  })

  test('refusé après 15 minutes', async () => {
    const leo = await player('leo')
    await leo.call('POST', '/riot/claim', target)
    await prisma.riotClaim.updateMany({ data: { expiresAt: new Date(0) } })
    expect((await leo.call('POST', '/riot/claim/verify')).status).toBe(410)
  })

  test('repris par qui le prouve, et retiré des runs de l’ancien', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { body } = await link(leo)
    await leo.call('POST', '/runs', {
      name: 'Noël',
      accountIds: [body.id],
      queues: [420],
      captureOn: 'kills',
      isPublic: true,
    })
    const refused = await leo.call('DELETE', `/riot/accounts/${body.id}`)
    expect(refused.status).toBe(409)
    const claim = await max.call('POST', '/riot/claim', target)
    expect(claim.body.takenByOther).toBe(true)
    expect((await link(max)).status).toBe(200)
    expect((await leo.call('GET', '/riot/accounts')).body).toEqual([])
    expect(await prisma.runAccount.count()).toBe(0)
  })

  test('relit les rangs à la demande, puis attend', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    await account(leo.id, 'un')
    await account(leo.id, 'deux')
    await account(max.id, 'trois')
    const gold = {
      queueType: 'RANKED_SOLO_5x5',
      tier: 'GOLD',
      rank: 'II',
      leaguePoints: 45,
    }
    riot.leagues
      .mockResolvedValue([gold])
      .mockRejectedValueOnce(new RiotError(503))
    const refresh = () => leo.call('POST', '/riot/accounts/refresh')
    // Un compte illisible se voit, et n'empêche pas de lire l'autre.
    expect(await refresh()).toMatchObject({
      status: 503,
      body: { error: 'riot' },
    })
    expect(await prisma.riotAccount.count({ where: { tier: 'GOLD' } })).toBe(1)
    expect((await refresh()).status).toBe(204)
    expect(riot.leagues).toHaveBeenCalledTimes(2)

    await prisma.riotAccount.updateMany({ data: { triedAt: null } })
    expect((await refresh()).status).toBe(204)
    expect(riot.leagues).toHaveBeenCalledTimes(4)
    const { body } = await leo.call('GET', '/riot/accounts')
    expect(body).toHaveLength(2)
    expect(body[0]).toMatchObject({
      tier: 'GOLD',
      nextReadAt: expect.any(String),
    })
    expect(body[0].triedAt).toBeUndefined()
  })

  test('introuvable, ou Riot en panne', async () => {
    const leo = await player('leo')
    riot.account.mockRejectedValueOnce(new RiotError(404))
    expect((await leo.call('POST', '/riot/claim', target)).status).toBe(404)
    riot.account.mockRejectedValueOnce(new RiotError(500))
    expect((await leo.call('POST', '/riot/claim', target)).status).toBe(503)
  })
})

describe('run', () => {
  test('tire cinq champions différents', async () => {
    const leo = await player('leo')
    const { status, body } = await newRun(leo)
    expect(status).toBe(201)
    expect(new Set(body.starters).size).toBe(5)
  })

  test('refuse le compte Riot d’un autre', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { id } = await account(max.id, 'max')
    expect((await newRun(leo, { accountIds: [id] })).status).toBe(400)
  })

  test('privé : invisible sans lien avec le joueur', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { body } = await newRun(leo, { isPublic: false })
    expect((await visitor(`/runs/${body.id}`)).status).toBe(403)
    expect((await max.call('GET', `/runs/${body.id}`)).status).toBe(403)
    expect((await leo.call('GET', `/runs/${body.id}`)).status).toBe(200)
    expect((await max.call('POST', `/runs/${body.id}/refresh`)).status).toBe(
      404,
    )
  })

  const serveMatch = (championId: number, over = {}) => {
    const start = Date.now() + 1000
    riot.matchIds.mockResolvedValue(['EUW1_1'])
    riot.match.mockResolvedValue({
      metadata: { matchId: 'EUW1_1' },
      info: {
        queueId: 420,
        gameStartTimestamp: start,
        gameEndTimestamp: start + 1000,
        gameDuration: 1,
        participants: [
          {
            participantId: 1,
            puuid: 'neuf',
            championId,
            win: false,
            kills: 0,
            deaths: 9,
            assists: 0,
            totalMinionsKilled: 100,
            neutralMinionsKilled: 4,
            gameEndedInEarlySurrender: false,
            ...over,
          },
        ],
      },
    })
    riot.timeline.mockResolvedValue({ info: { frames: [] } })
  }

  test('lit une défaite une seule fois, avec un puuid relu après un changement de clé', async () => {
    const leo = await player('leo')
    const { body } = await newRun(leo)
    serveMatch(body.starters[0])
    riot.matchIds.mockRejectedValueOnce(new RiotError(400))
    riot.account.mockResolvedValue({ puuid: 'neuf' })

    const { body: page } = await leo.call('POST', `/runs/${body.id}/refresh`)
    expect(page.team).toHaveLength(4)
    expect(page.fallen).toMatchObject([{ championId: body.starters[0] }])
    expect(page.history).toHaveLength(1)

    await prisma.run.updateMany({ data: { triedAt: null } })
    const again = await leo.call('POST', `/runs/${body.id}/refresh`)
    expect(again.body.team).toHaveLength(4)
    expect(riot.match).toHaveBeenCalledTimes(1)
  })

  test('ne redemande pas à Riot avant deux minutes, même en cliquant deux fois', async () => {
    const leo = await player('leo')
    const { body } = await newRun(leo)
    riot.matchIds.mockResolvedValue([])
    const click = () => leo.call('POST', `/runs/${body.id}/refresh`)
    await Promise.all([click(), click()])
    const { body: page } = await click()
    expect(riot.matchIds).toHaveBeenCalledTimes(1)
    const wait = new Date(page.nextReadAt).getTime() - Date.now()
    expect(wait).toBeGreaterThan(60_000)
    expect(wait).toBeLessThanOrEqual(120_000)

    await prisma.run.updateMany({
      data: { triedAt: new Date(Date.now() - 121_000) },
    })
    const later = await leo.call('GET', `/runs/${body.id}`)
    expect(later.body.nextReadAt).toBeNull()
    await click()
    expect(riot.matchIds).toHaveBeenCalledTimes(2)
  })

  test('une panne laisse le run en l’état et se voit', async () => {
    const leo = await player('leo')
    const { body } = await newRun(leo)
    riot.matchIds.mockRejectedValue(new RiotError(503))
    const page = await leo.call('POST', `/runs/${body.id}/refresh`)
    expect(page.body).toMatchObject({ readFailed: true, readAt: null })
    expect(page.body.team).toHaveLength(5)
  })

  const played = (championId: number, over = {}) => ({
    matchId: 'EUW1_9',
    championId,
    win: false,
    remake: false,
    kills: [] as number[],
    assists: [],
    killedBy: [30],
    cs: 104,
    startedAt: Date.now() + 1000,
    score: { kills: 0, deaths: 1, assists: 0 },
    duration: 1,
    endedAt: new Date(Date.now() + 2000),
    ...over,
  })
  const stateOf = async (id: string) =>
    (await prisma.run.findUniqueOrThrow({ where: { id } }))
      .state as unknown as RunState
  const setState = async (id: string, over: Partial<RunState>) =>
    prisma.run.update({
      where: { id },
      data: { state: { ...(await stateOf(id)), ...over } as object },
    })

  test('le bilan ne compte que ses propres runs', async () => {
    const lea = await player('Bilan')
    const other = await player('Autre')
    const { body } = await newRun(lea)
    await newRun(other)
    await prisma.runGame.create({
      data: {
        runId: body.id,
        matchId: 'EUW1_1',
        number: 1,
        championId: body.starters[0],
        win: true,
        remake: false,
        kills: 4,
        deaths: 2,
        assists: 6,
        duration: 1200,
        endedAt: new Date(),
        cs: 100,
        killedBy: [],
        team: body.starters,
        events: [],
      },
    })
    const summary = await lea.call('GET', '/runs/summary')
    expect(summary.status).toBe(200)
    expect(summary.body).toMatchObject({
      runs: 1,
      games: 1,
      wins: 1,
      records: { kills: { value: 4, run: { id: body.id, isOver: false } } },
      champions: [{ championId: body.starters[0], games: 1, kda: 5 }],
    })
    expect((await other.call('GET', '/runs/summary')).body.games).toBe(0)
    expect((await visitor('/runs/summary')).status).toBe(401)
  })

  test('deux lectures simultanées n’appliquent la partie qu’une fois', async () => {
    const leo = await player('leo')
    const { body } = await newRun(leo)
    const game = played(body.starters[0])
    await Promise.all([
      saveGame(prisma, body.id, game),
      saveGame(prisma, body.id, game),
    ])
    expect((await stateOf(body.id)).games).toBe(1)
    const page = await visitor(`/runs/${body.id}`)
    expect(page.body.history[0]).toMatchObject({
      cs: 104,
      killedBy: [30],
      team: body.starters,
    })
  })

  test('rien n’annonce qu’une roulette est cachée dans la prochaine partie', async () => {
    const leo = await player('leo')
    const { body } = await newRun(leo)
    await setState(body.id, { roulette: true })
    const { body: page } = await leo.call('GET', `/runs/${body.id}`)
    expect(page).not.toHaveProperty('roulette')
    const { body: runs } = await leo.call('GET', '/runs')
    expect(runs[0]).not.toHaveProperty('roulette')
  })

  test('le gagnant de la roulette reste caché jusqu’à ce que le joueur la lance', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { body } = await newRun(leo)
    await setState(body.id, { roulette: true })
    const prize = [1, 2, 3, 4, 5, 6].find((id) => !body.starters.includes(id))
    await saveGame(
      prisma,
      body.id,
      played(body.starters[0], { win: true, kills: [prize] }),
    )

    const { body: page } = await leo.call('GET', `/runs/${body.id}`)
    expect(page).toMatchObject({ spins: 1, captures: 0 })
    expect(page.pending).toBeUndefined()
    expect(page.history[0]).toMatchObject({
      roulette: {
        candidates: [{ championId: prize, kills: 1 }],
        winner: null,
        isSpun: false,
      },
      events: [],
    })

    const spin = (who: Player) =>
      who.call('POST', `/runs/${body.id}/roulette`, { matchId: 'EUW1_9' })
    expect((await spin(max)).status).toBe(404)
    const { body: spun } = await spin(leo)
    expect(spun).toMatchObject({ spins: 0, captures: 1 })
    expect(spun.storage).toMatchObject([{ championId: prize }])
    expect(spun.history[0]).toMatchObject({
      roulette: { winner: prize, isSpun: true },
      events: [{ type: 'captured', championId: prize }],
    })
    expect((await spin(leo)).status).toBe(409)
  })

  test('on échange équipe et stockage, sauf chez les autres', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { body } = await newRun(leo)
    const gauges = { loyalty: 10, energy: 5, rest: 0 }
    await setState(body.id, { storage: [{ championId: 40, ...gauges }] })
    const swap = (who: Player, a: number, b: number | null) =>
      who.call('POST', `/runs/${body.id}/swap`, { a, b })

    expect((await swap(max, 40, body.starters[0])).status).toBe(404)
    const { body: page } = await swap(leo, 40, body.starters[0])
    expect(page.team[0].championId).toBe(40)
    expect(page.storage).toMatchObject([{ championId: body.starters[0] }])
    expect((await swap(leo, body.starters[0], null)).status).toBe(409)
  })
})

describe('groupe', () => {
  const withGroup = async () => {
    const leo = await player('leo')
    const { body } = await leo.call('POST', '/groups', {
      name: 'Les amis',
      isPrivate: true,
    })
    const page = await leo.call('GET', `/groups/${body.id}`)
    return { leo, id: body.id, code: page.body.invite.code }
  }

  test('on le rejoint par lien, avec un run en cours', async () => {
    const { leo, id, code } = await withGroup()
    const max = await player('max')
    expect((await max.call('GET', `/groups/${id}`)).status).toBe(403)
    const run = await newRun(max, { isPublic: false })
    await max.call('POST', `/invites/${code}/join`, { runId: run.body.id })
    const { body } = await leo.call('GET', `/groups/${id}`)
    expect(body.members).toHaveLength(2)
    expect(body.runs).toHaveLength(1)
    // Le run privé reste lisible par les membres du groupe.
    const seen = await leo.call('GET', `/runs/${run.body.id}`)
    expect(seen.body).toMatchObject({ groupRank: 1, isMine: false })
  })

  test('le lien vaut invitation, jusqu’à son expiration', async () => {
    const { code } = await withGroup()
    expect((await visitor(`/invites/${code}`)).body).toMatchObject({
      name: 'Les amis',
      isExpired: false,
    })
    await prisma.group.updateMany({ data: { inviteExpiresAt: new Date(0) } })
    expect((await visitor(`/invites/${code}`)).body.isExpired).toBe(true)
    const max = await player('max')
    expect((await max.call('POST', `/invites/${code}/join`, {})).status).toBe(
      410,
    )
  })

  test('seul l’organisateur gère, et un exclu ne revient pas avec l’ancien lien', async () => {
    const { leo, id, code } = await withGroup()
    const max = await player('max')
    await max.call('POST', `/invites/${code}/join`, {})
    expect(
      (await max.call('PATCH', `/groups/${id}`, { name: 'x' })).status,
    ).toBe(403)
    const out = await max.call('DELETE', `/groups/${id}/members/${leo.id}`)
    expect(out.status).toBe(403)
    await leo.call('DELETE', `/groups/${id}/members/${max.id}`)
    expect((await max.call('POST', `/invites/${code}/join`, {})).status).toBe(
      410,
    )
  })

  test('seul l’organisateur le supprime, les runs restent', async () => {
    const { leo, id, code } = await withGroup()
    const max = await player('max')
    const run = await newRun(max, { isPublic: false })
    await max.call('POST', `/invites/${code}/join`, { runId: run.body.id })
    expect((await max.call('DELETE', `/groups/${id}`)).status).toBe(403)
    expect((await leo.call('DELETE', `/groups/${id}`)).status).toBe(204)
    expect((await leo.call('GET', '/groups')).body).toHaveLength(0)
    expect((await visitor(`/invites/${code}`)).status).toBe(404)
    expect(
      (await max.call('GET', `/runs/${run.body.id}`)).body.group,
    ).toBeNull()
    // Sans groupe commun, le run privé redevient illisible.
    expect((await leo.call('GET', `/runs/${run.body.id}`)).status).toBe(403)
  })

  test('survit au départ de l’organisateur', async () => {
    const { leo, id, code } = await withGroup()
    const max = await player('max')
    await max.call('POST', `/invites/${code}/join`, {})
    await leo.call('DELETE', '/me')
    expect((await max.call('GET', `/groups/${id}`)).body.isOwner).toBe(true)
  })
})
