import { execFileSync } from 'node:child_process'
import { RiotError } from '@zychid/riot/client'
import { isPlayedIn } from '@zychid/riot/roles'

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

  test('suit les réglages choisis, mono-rôle compris', async () => {
    const leo = await player('leo')
    const settings = { starters: 6, loyalty: 8, energy: 3, role: 'UTILITY' }
    const { body } = await newRun(leo, { settings })
    expect(body.starters).toHaveLength(6)
    expect(body.starters.every((id: number) => isPlayedIn(id, 'UTILITY'))).toBe(
      true,
    )
    const { body: page } = await leo.call('GET', `/runs/${body.id}`)
    expect(page.settings).toMatchObject(settings)
    expect(page.team[0]).toMatchObject({ loyalty: 8, energy: 3 })
    expect(page.storage).toHaveLength(1)

    // Seuls les supports tués entrent dans la roulette.
    await setState(body.id, { roulette: true })
    const [support, other] = [true, false].map((isIn) =>
      champions.find(
        ({ id }) =>
          isPlayedIn(id, 'UTILITY') === isIn && !body.starters.includes(id),
      ),
    )
    const game = played(body.starters[0], {
      win: true,
      kills: [support?.id, other?.id],
    })
    await saveGame(prisma, body.id, game)
    const { body: after } = await leo.call('GET', `/runs/${body.id}`)
    expect(after.history[0].roulette.candidates).toEqual([
      { championId: support?.id, kills: 1 },
    ])
  })

  test('refuse des réglages hors limites', async () => {
    const leo = await player('leo')
    const { status } = await newRun(leo, { settings: { starters: 50 } })
    expect(status).toBe(400)
  })

  describe('Soul Link', () => {
    const pair = async () => {
      const [leo, max] = [await player('leo'), await player('max')]
      const a = await newRun(leo, {
        isSoul: true,
        isPublic: false,
        settings: { loyalty: 8 },
      })
      const { body: waiting } = await leo.call('GET', `/runs/${a.body.id}`)
      const { code } = waiting.soul
      const b = await newRun(max, { soulCode: code })
      return { leo, max, a: a.body, b: b.body, code, waiting }
    }
    const pageOf = async (who: Player, id: string) =>
      (await who.call('GET', `/runs/${id}`)).body

    test('attend le partenaire, puis lie les champions deux à deux', async () => {
      const { leo, max, a, b, code, waiting } = await pair()
      expect(waiting).toMatchObject({ isWaiting: true })
      const page = await pageOf(leo, a.id)
      expect(page).toMatchObject({ isWaiting: false, soul: { code: null } })
      expect(page.soul.partner.runId).toBe(b.id)
      expect(page.soul.links).toEqual(
        a.starters.map((mine: number, index: number) => ({
          mine,
          theirs: b.starters[index],
        })),
      )
      // Les réglages du premier valent pour les deux.
      expect((await pageOf(max, b.id)).settings.loyalty).toBe(8)
      // Le lien ne sert qu'une fois, et un run privé reste caché aux autres.
      const eve = await player('eve')
      expect((await newRun(eve, { soulCode: code })).status).toBe(410)
      expect((await pageOf(eve, b.id)).soul).toMatchObject({
        partner: null,
        links: [],
      })
      expect((await eve.call('GET', `/runs/${a.id}`)).status).toBe(403)
      expect((await max.call('GET', `/runs/${a.id}`)).status).toBe(200)
    })

    test('on ne se rejoint pas soi-même, et on peut renoncer tant qu’on est seul', async () => {
      const leo = await player('leo')
      const { body } = await newRun(leo, { isSoul: true })
      const { soul } = await pageOf(leo, body.id)
      expect((await newRun(leo, { soulCode: soul.code })).status).toBe(409)
      expect((await leo.call('DELETE', `/runs/${body.id}`)).status).toBe(204)
      expect(await prisma.run.count()).toBe(0)
      const other = await newRun(leo)
      const kept = await leo.call('DELETE', `/runs/${other.body.id}`)
      expect(kept.status).toBe(409)
    })

    test('une mort emporte le champion lié, jusqu’à finir le run', async () => {
      const { leo, max, a, b } = await pair()
      for (const [index, championId] of a.starters.entries()) {
        const at = Date.now() + index * 10_000
        await saveGame(
          prisma,
          a.id,
          played(championId, {
            matchId: `M${index}`,
            startedAt: at,
            endedAt: new Date(at + 5000),
          }),
        )
        if (index === 0) {
          const page = await pageOf(max, b.id)
          expect(page.team).toHaveLength(4)
          expect(page.fallen).toMatchObject([
            { championId: b.starters[0], cause: 'linked' },
          ])
          // Une partie chez le partenaire : la perte suivante s'y raconte.
          await saveGame(
            prisma,
            b.id,
            played(b.starters[1], {
              win: true,
              startedAt: at + 6000,
              endedAt: new Date(at + 7000),
            }),
          )
        }
      }
      expect((await pageOf(leo, a.id)).endedAt).not.toBeNull()
      const page = await pageOf(max, b.id)
      expect(page).toMatchObject({ wins: 1, team: [] })
      expect(page.endedAt).not.toBeNull()
      expect(page.history[0].events.at(-1)).toEqual({ type: 'over' })
    })

    test('deux lectures croisées ne se bloquent pas', async () => {
      const { leo, max, a, b } = await pair()
      await Promise.all([
        saveGame(prisma, a.id, played(a.starters[0])),
        saveGame(prisma, b.id, played(b.starters[1])),
      ])
      expect((await pageOf(leo, a.id)).team).toHaveLength(3)
      expect((await pageOf(max, b.id)).team).toHaveLength(3)
    })

    test('les captures se lient à la prochaine du partenaire', async () => {
      const { leo, max, a, b } = await pair()
      const capture = async (who: Player, run: typeof a, skip: number[]) => {
        await setState(run.id, { roulette: true })
        const prize = champions.find(
          ({ id }) => !run.starters.includes(id) && !skip.includes(id),
        )?.id as number
        const matchId = `C${run.id.slice(0, 8)}`
        await saveGame(
          prisma,
          run.id,
          played(run.starters[0], { matchId, win: true, kills: [prize] }),
        )
        await who.call('POST', `/runs/${run.id}/roulette`, { matchId })
        return prize
      }
      const mine = await capture(leo, a, [])
      expect((await pageOf(leo, a.id)).soul.links).toHaveLength(5)
      const theirs = await capture(max, b, [])
      expect((await pageOf(leo, a.id)).soul.links.at(-1)).toEqual({
        mine,
        theirs,
      })
    })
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

  test('même départ pour tous, jusqu’à un nouveau tirage', async () => {
    const { leo, id, code } = await withGroup()
    const max = await player('max')
    const old = await newRun(max)
    await leo.call('PATCH', `/groups/${id}`, { isShared: true })
    // Un run déjà parti ne peut pas entrer.
    const late = await max.call('POST', `/invites/${code}/join`, {
      runId: old.body.id,
    })
    expect(late).toMatchObject({ status: 409, body: { error: 'meme-depart' } })
    await max.call('POST', `/invites/${code}/join`, {})
    const one = await newRun(leo, { groupId: id })
    const two = await newRun(max, { groupId: id })
    expect(two.body.starters).toEqual(one.body.starters)
    const { body } = await max.call('GET', `/groups/${id}`)
    expect(body.draw).toEqual(one.body.starters)
    expect(body.runs[0].settings.isShared).toBe(true)

    await leo.call('PATCH', `/groups/${id}`, { isShared: false })
    expect((await leo.call('GET', `/groups/${id}`)).body.draw).toEqual([])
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
