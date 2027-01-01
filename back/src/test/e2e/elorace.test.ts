import { execFileSync } from 'node:child_process'
import { RiotError } from '@zychid/riot/client'

import { loadConfig } from '../../main/application/config'
import { createLive } from '../../main/domain/elorace/live'
import { createProfiles } from '../../main/domain/elorace/profiles'
import { syncOpenChallenges } from '../../main/domain/elorace/sync'
import { openSession } from '../../main/domain/sessions'
import { createPrisma } from '../../main/infra/orm/prisma'
import { buildServer } from '../../main/interfaces/http/server'

const databaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://zychid:zychid@127.0.0.1:5471/zychid_test'
if (!new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL doit nommer une base en _test')
}

const SITE = 'https://elorace.test'
const HOUR = 3_600_000
const DAY = 24 * HOUR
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
const clients = { lol: riot, tft: riot }
const twitch = {
  link: {
    authorizeUrl: ({ state }: { state: string }) =>
      `https://twitch.test/?state=${state}`,
    fetchChannel: jest.fn(),
  },
  streams: jest.fn(),
}
const live = createLive(prisma, twitch)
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
      accounts: {
        create: {
          gameName: displayName,
          tagLine: 'EUW',
          region: 'euw1',
          puuid: `p-${displayName}`,
        },
      },
    },
    include: { accounts: true },
  })
  const token = await openSession(prisma, user.id)
  const call = async (
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    url: string,
    payload?: object,
  ) => {
    const response = await app.inject({
      method,
      url: `/api${url}`,
      payload,
      cookies: { '__Host-zychid-session': token },
      headers: { host: 'elorace.test', origin: SITE },
    })
    return {
      status: response.statusCode,
      body: response.body ? response.json() : null,
    }
  }
  return { id: user.id, accountId: user.accounts[0]?.id ?? '', token, call }
}
type Player = Awaited<ReturnType<typeof player>>

const visitor = async (url: string) => {
  const response = await app.inject({
    url: `/api${url}`,
    headers: { host: 'elorace.test' },
  })
  return { status: response.statusCode, body: response.json() }
}

const date = (offset: number) => new Date(Date.now() + offset).toISOString()
const newChallenge = async (owner: Player, over: object = {}) => {
  const input = {
    name: 'Course de janvier',
    startsAt: date(0),
    endsAt: date(30 * DAY),
    maxGames: 100,
    rankBy: 'final',
    isPublic: true,
    accountIds: [owner.accountId],
    ...over,
  }
  const { status, body } = await owner.call('POST', '/challenges', input)
  const page = body.id
    ? (await owner.call('GET', `/challenges/${body.id}`)).body
    : null
  return { status, body, id: body.id, code: page?.invite.code, input }
}
const join = (who: Player, code: string, accountIds = [who.accountId]) =>
  who.call('POST', `/challenge-invites/${code}/join`, { accountIds })

const TEAMS = {
  size: 2,
  list: [
    { name: 'Les Hardstuck', emblem: 'hourglass' },
    { name: 'Rang 5', emblem: 'checker' },
  ],
}
const joinTeam = (who: Player, code: string, teamId?: string) =>
  who.call('POST', `/challenge-invites/${code}/join`, {
    accountIds: [who.accountId],
    teamId,
  })
type Teams = { id: string; name: string; gone: object[] }[]
/** Les équipes du défi dans l'ordre de l'organisateur, et qui est où. */
const teamsOf = async (id: string) => {
  const { body } = await visitor(`/challenges/${id}`)
  const teams = (body.teams as (Teams[number] & { order: number })[]).sort(
    (a, b) => a.order - b.order,
  )
  return teams.map((team) => ({
    ...team,
    members: (body.players as { teamId: string; displayName: string }[])
      .filter(({ teamId }) => teamId === team.id)
      .map(({ displayName }) => displayName)
      .sort(),
  }))
}

const rank = (leaguePoints: number, division = 'III') => [
  { queueType: 'RANKED_SOLO_5x5', tier: 'GOLD', rank: division, leaguePoints },
]
const serveMatch = (id: string, over = {}, puuid = 'e-leo') => {
  const start = Date.now() + 1000
  riot.matchIds.mockResolvedValue([id])
  riot.match.mockResolvedValue({
    metadata: { matchId: id },
    info: {
      queueId: 420,
      gameStartTimestamp: start,
      gameEndTimestamp: start + 1,
      gameDuration: 1800,
      participants: [
        {
          participantId: 1,
          puuid,
          championId: 157,
          win: true,
          kills: 9,
          deaths: 2,
          assists: 6,
          totalMinionsKilled: 200,
          neutralMinionsKilled: 8,
          visionScore: 21,
          teamId: 100,
          gameEndedInEarlySurrender: false,
          ...over,
        },
      ],
    },
  })
}
/** Recule le défi dans le temps : ses dates, ses inscriptions et ses lectures. */
const age = async (id: string, ms: number) => {
  const shift = `${ms / 1000} seconds`
  await prisma.$executeRaw`UPDATE "Challenge" SET "startsAt" = "startsAt" - ${shift}::interval, "endsAt" = "endsAt" - ${shift}::interval, "triedAt" = NULL WHERE id = ${id}`
  await prisma.$executeRaw`UPDATE "Participant" SET "joinedAt" = "joinedAt" - ${shift}::interval`
  await prisma.$executeRaw`UPDATE "RankReading" SET at = at - ${shift}::interval`
  await prisma.$executeRaw`UPDATE "RankedGame" SET "startedAt" = "startedAt" - ${shift}::interval, "endedAt" = "endedAt" - ${shift}::interval`
}
const sync = () => syncOpenChallenges(prisma, clients, () => undefined)

beforeAll(async () => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
  app = await buildServer({
    config: loadConfig({ DATABASE_URL: databaseUrl, SITE_ORIGINS: SITE }),
    prisma,
    oauth: {},
    riotElorace: clients,
    live,
    discord,
    champions: () => Promise.reject(new Error('inutile ici')),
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
  twitch.link.fetchChannel.mockReset()
  twitch.streams.mockReset().mockResolvedValue([])
  riot.account.mockImplementation((_, gameName: string) =>
    Promise.resolve({ puuid: `e-${gameName}`, gameName, tagLine: 'EUW' }),
  )
  riot.leagues.mockResolvedValue(rank(10))
  riot.matchIds.mockResolvedValue([])
  riot.tftLeagues.mockResolvedValue([])
  riot.tftMatchIds.mockResolvedValue([])
})
afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

describe('créer', () => {
  test('l’organisateur est inscrit, avec son rang de départ', async () => {
    const leo = await player('leo')
    const { status, id } = await newChallenge(leo)
    expect(status).toBe(201)
    const { body } = await visitor(`/challenges/${id}`)
    expect(body).toMatchObject({ isIn: false, isOwner: false, invite: null })
    expect(body.players).toMatchObject([
      {
        id: leo.accountId,
        userId: leo.id,
        alias: null,
        account: { gameName: 'leo', tagLine: 'EUW', region: 'euw1' },
        place: 1,
        start: { tier: 'GOLD', leaguePoints: 10 },
      },
    ])
    // Le puuid propre à la clé d'Elorace ne remplace pas celui de Nuzlol.
    expect(
      await prisma.riotAccount.findUnique({ where: { id: leo.accountId } }),
    ).toMatchObject({ puuid: 'p-leo', puuidElorace: 'e-leo' })
  })

  test('refuse des dates à l’envers et le compte d’un autre', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const wrong = await newChallenge(leo, { endsAt: date(-HOUR) })
    expect(wrong).toMatchObject({ status: 400, body: { error: 'dates' } })
    const stolen = await newChallenge(leo, { accountIds: [max.accountId] })
    expect(stolen).toMatchObject({ status: 400, body: { error: 'compte' } })
  })

  test('une panne de Riot n’empêche pas de créer', async () => {
    const leo = await player('leo')
    riot.leagues.mockRejectedValue(new RiotError(503))
    const { status, id } = await newChallenge(leo)
    expect(status).toBe(201)
    const { body } = await leo.call('GET', `/challenges/${id}`)
    expect(body.players[0].place).toBeNull()
  })
})

describe('rejoindre', () => {
  test('par lien, une seule fois, avec un compte à soi', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { id, code } = await newChallenge(leo, { isPublic: false })
    expect((await visitor(`/challenges/${id}`)).status).toBe(403)
    expect((await max.call('GET', `/challenges/${id}`)).status).toBe(403)
    expect((await visitor(`/challenge-invites/${code}`)).body).toMatchObject({
      name: 'Course de janvier',
      owner: { displayName: 'leo' },
      challengeId: null,
      players: [{ displayName: 'leo' }],
    })
    expect((await join(max, code, [leo.accountId])).status).toBe(400)
    expect((await join(max, code)).body).toEqual({ id })
    expect((await join(max, code)).status).toBe(200)
    const { body } = await max.call('GET', `/challenges/${id}`)
    expect(body.players).toHaveLength(2)
    expect(body.isIn).toBe(true)
  })

  test('incrustation : une clé par joueur, qui disparaît avec lui', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { id, code } = await newChallenge(leo, { isPublic: false })
    await join(max, code)
    const keyOf = async (who: Player) =>
      (await who.call('GET', `/challenges/${id}`)).body.overlayKey
    const url = `/overlays/challenges/${await keyOf(max)}`
    expect(await keyOf(leo)).not.toBe(await keyOf(max))
    const { status, body } = await visitor(url)
    expect(status).toBe(200)
    expect(body).toMatchObject({ id, meId: max.id })
    expect(body.players).toHaveLength(2)
    expect((await visitor(`/overlays/challenges/${id}`)).status).toBe(404)

    await max.call('DELETE', `/challenges/${id}/participants/${max.id}`)
    expect((await visitor(url)).status).toBe(404)
  })

  test('un visiteur ne reçoit aucune clé d’incrustation', async () => {
    const { id } = await newChallenge(await player('leo'))
    expect((await visitor(`/challenges/${id}`)).body.overlayKey).toBeNull()
  })

  test('plus personne n’entre après la fin ou avec un vieux lien', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { id, code } = await newChallenge(leo)
    await leo.call('POST', `/challenges/${id}/invite`)
    expect((await join(max, code)).status).toBe(410)
    const { body } = await leo.call('GET', `/challenges/${id}`)
    await age(id, 31 * DAY)
    expect(await join(max, body.invite.code)).toMatchObject({
      status: 410,
      body: { error: 'defi-fini' },
    })
  })
})

test('deux comptes engagés : deux lignes au pseudo du joueur', async () => {
  const leo = await player('leo')
  const { id: second } = await prisma.riotAccount.create({
    data: {
      gameName: 'leo du soir',
      tagLine: 'EUW',
      region: 'euw1',
      puuid: 'p-soir',
      userId: leo.id,
    },
  })
  const { id } = await newChallenge(leo, {
    accountIds: [leo.accountId, second],
  })
  const { body } = await visitor(`/challenges/${id}`)
  const rows = body.players.map((row: Record<string, unknown>) => [
    row.id,
    row.userId,
    row.displayName,
    row.alias,
  ])
  expect(rows).toHaveLength(2)
  expect(rows).toEqual(
    expect.arrayContaining([
      [leo.accountId, leo.id, 'leo', 'leo#EUW'],
      [second, leo.id, 'leo', 'leo du soir#EUW'],
    ]),
  )
})

describe('équipes', () => {
  test('on choisit une équipe qui a une place, avec un seul compte', async () => {
    const [leo, jade, tom] = [
      await player('leo'),
      await player('jade'),
      await player('tom'),
    ]
    const { id, code } = await newChallenge(leo, { teams: TEAMS })
    const [mine, other] = await teamsOf(id)
    expect(mine?.members).toEqual(['leo'])
    expect((await joinTeam(jade, code)).body.error).toBe('equipe')
    expect((await joinTeam(jade, code, mine?.id)).status).toBe(200)
    expect(await joinTeam(tom, code, mine?.id)).toMatchObject({
      status: 409,
      body: { error: 'equipe-pleine' },
    })
    const { body } = await visitor(`/challenge-invites/${code}`)
    expect(body).toMatchObject({
      teamSize: 2,
      teams: [
        {
          name: 'Les Hardstuck',
          members: [
            { displayName: 'leo', rank: { tier: 'GOLD' } },
            { displayName: 'jade' },
          ],
        },
        { name: 'Rang 5', members: [] },
      ],
    })
    expect((await joinTeam(tom, code, other?.id)).status).toBe(200)
  })

  test('l’organisateur déplace les joueurs jusqu’au début, puis c’est bloqué', async () => {
    const [leo, jade] = [await player('leo'), await player('jade')]
    const { id, code } = await newChallenge(leo, {
      teams: TEAMS,
      startsAt: date(DAY),
    })
    const [mine, other] = await teamsOf(id)
    await joinTeam(jade, code, mine?.id)
    const move = (who: Player, userId: string, teamId?: string | null) =>
      who.call('PUT', `/challenges/${id}/teams`, {
        players: [{ userId, teamId }],
      })
    expect((await move(jade, jade.id, other?.id)).status).toBe(403)
    expect((await move(leo, jade.id, other?.id)).status).toBe(204)
    expect((await teamsOf(id)).map(({ members }) => members)).toEqual([
      ['leo'],
      ['jade'],
    ])
    // Sans équipe au début : la plus petite l'accueille.
    await move(leo, jade.id, null)
    await age(id, DAY + 60_000)
    expect((await teamsOf(id))[1]?.members).toEqual(['jade'])
    expect(await move(leo, jade.id, mine?.id)).toMatchObject({
      status: 409,
      body: { error: 'equipes-bloquees' },
    })
  })

  test('un joueur parti sort du total, et ne revient que dans son équipe', async () => {
    const [leo, tom] = [await player('leo'), await player('tom')]
    const { id, code } = await newChallenge(leo, { teams: TEAMS })
    const [mine, other] = await teamsOf(id)
    await joinTeam(tom, code, other?.id)
    await tom.call('DELETE', `/challenges/${id}/participants/${tom.id}`)
    expect((await teamsOf(id))[1]).toMatchObject({
      members: [],
      gone: [{ displayName: 'tom', at: expect.any(String) }],
    })
    expect((await joinTeam(tom, code, mine?.id)).status).toBe(409)
    expect((await joinTeam(tom, code, other?.id)).status).toBe(200)
    expect((await teamsOf(id))[1]).toMatchObject({ members: ['tom'], gone: [] })
  })

  test('avant le début, les équipes se modifient', async () => {
    const [leo, jade] = [await player('leo'), await player('jade')]
    const { id, code } = await newChallenge(leo, {
      teams: TEAMS,
      startsAt: date(DAY),
    })
    const [mine, other] = await teamsOf(id)
    await joinTeam(jade, code, mine?.id)
    const edit = (teams: object | null) =>
      leo.call('PATCH', `/challenges/${id}`, { teams })
    const renamed = { id: other?.id, name: 'Full tilt', emblem: 'bolt' }
    const added = { name: 'Bot diff', emblem: 'ring' }
    expect((await edit({ size: 1, list: [renamed, added] })).status).toBe(204)
    expect(
      (await teamsOf(id)).map(({ name, members }) => [name, members]),
    ).toEqual([
      ['Full tilt', []],
      ['Bot diff', []],
    ])
    const twins = [added, { ...added, emblem: 'star' }]
    expect((await edit({ size: 2, list: twins })).status).toBe(400)
    expect((await edit(null)).status).toBe(204)
    expect(await teamsOf(id)).toEqual([])
    await age(id, DAY + 60_000)
    expect((await edit(TEAMS)).body.error).toBe('defi-lance')
  })
})

describe('lire les parties', () => {
  test('une partie est lue une fois, avec les LP pris', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo)
    await age(id, HOUR)
    serveMatch('EUW1_1')
    // La partie finit dans une seconde : on la vieillit avec le reste.
    riot.leagues.mockResolvedValue(rank(32))
    await leo.call('POST', `/challenges/${id}/refresh`)
    await prisma.$executeRaw`UPDATE "RankedGame" SET "startedAt" = "startedAt" - interval '10 minutes', "endedAt" = "endedAt" - interval '10 minutes'`
    const { body } = await leo.call('GET', `/challenges/${id}`)
    expect(body).toMatchObject({
      readFailed: false,
      readAt: expect.any(String),
    })
    expect(body.players[0]).toMatchObject({
      wins: 1,
      losses: 0,
      gain: 22,
      streak: 1,
      champion: 157,
      games: [{ matchId: 'EUW1_1', lp: 22, vision: 21, teamId: 100 }],
    })
    await leo.call('POST', `/challenges/${id}/refresh`)
    expect(riot.matchIds).toHaveBeenCalledTimes(1)
    await prisma.challenge.updateMany({ data: { triedAt: null } })
    await leo.call('POST', `/challenges/${id}/refresh`)
    expect(riot.match).toHaveBeenCalledTimes(1)
    expect(riot.timeline).not.toHaveBeenCalled()
  })

  test('sans nouvelle partie, le rang est relu une fois par jour', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo)
    await sync()
    expect(riot.leagues).toHaveBeenCalledTimes(1)
    await age(id, 25 * HOUR)
    await sync()
    expect(riot.leagues).toHaveBeenCalledTimes(2)
  })

  test('avant le début, rien n’est lu ; au début, le rang de départ', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo, { startsAt: date(DAY) })
    await sync()
    expect(riot.matchIds).not.toHaveBeenCalled()
    await age(id, DAY + 60_000)
    riot.leagues.mockResolvedValue(rank(70))
    await sync()
    const { body } = await leo.call('GET', `/challenges/${id}`)
    expect(body.players[0]).toMatchObject({
      start: { leaguePoints: 70 },
      gain: 0,
    })
  })

  test('une panne se voit et ne ferme pas le défi', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo)
    await age(id, 30 * DAY + HOUR)
    riot.matchIds.mockRejectedValue(new RiotError(503))
    await sync()
    const { body } = await leo.call('GET', `/challenges/${id}`)
    expect(body).toMatchObject({ readFailed: true, isClosed: false })
  })

  test('une fois fermé, retirer son compte ne change pas le classement', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { id, code } = await newChallenge(leo)
    await join(max, code)
    const remove = () => leo.call('DELETE', `/riot/accounts/${leo.accountId}`)
    expect((await remove()).status).toBe(409)
    await age(id, 30 * DAY + HOUR)
    riot.leagues.mockResolvedValue(rank(90))
    await sync()
    const before = await visitor(`/challenges/${id}`)
    expect(before.body).toMatchObject({ isClosed: true })
    expect((await remove()).status).toBe(204)
    expect((await visitor(`/challenges/${id}`)).body).toEqual(before.body)
    riot.matchIds.mockClear()
    await sync()
    expect(riot.matchIds).not.toHaveBeenCalled()
  })
})

describe('gérer', () => {
  test('une fois lancé, seuls le nom, la fin et la visibilité changent', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo)
    const edit = (body: object) => leo.call('PATCH', `/challenges/${id}`, body)
    expect((await edit({ name: 'Autre', isPublic: false })).status).toBe(204)
    expect(await edit({ maxGames: 5 })).toMatchObject({
      status: 409,
      body: { error: 'defi-lance' },
    })
    expect((await edit({ maxGames: 100 })).status).toBe(204)
    expect((await edit({ endsAt: date(-1) })).status).toBe(400)
    await age(id, 31 * DAY)
    expect((await edit({ name: 'Trop tard' })).body.error).toBe('defi-fini')
  })

  test('avant le début, tout change', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo, { startsAt: date(DAY) })
    const { status } = await leo.call('PATCH', `/challenges/${id}`, {
      maxGames: 5,
      rankBy: 'progress',
    })
    expect(status).toBe(204)
  })

  test('seul l’organisateur retire un joueur, et l’ancien lien meurt', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { id, code } = await newChallenge(leo)
    await join(max, code)
    const kick = (who: Player, target: Player) =>
      who.call('DELETE', `/challenges/${id}/participants/${target.id}`)
    expect((await kick(max, leo)).status).toBe(403)
    expect((await kick(leo, max)).status).toBe(204)
    expect((await join(max, code)).status).toBe(410)
    expect((await max.call('DELETE', `/challenges/${id}`)).status).toBe(403)
    expect((await leo.call('DELETE', `/challenges/${id}`)).status).toBe(204)
    expect((await visitor(`/challenges/${id}`)).status).toBe(404)
  })

  test('le défi survit au départ de l’organisateur', async () => {
    const [leo, max] = [await player('leo'), await player('max')]
    const { id, code } = await newChallenge(leo)
    await join(max, code)
    await leo.call('DELETE', '/me')
    const { body } = await max.call('GET', `/challenges/${id}`)
    expect(body).toMatchObject({ isOwner: true })
    expect(body.players).toHaveLength(1)
  })
})

test('mes défis : les miens et mes favoris, avec ma place', async () => {
  const [leo, max] = [await player('leo'), await player('max')]
  const mine = await newChallenge(leo)
  const other = await newChallenge(max)
  const secret = await newChallenge(max, { isPublic: false })
  const star = (id: string) => leo.call('PUT', `/challenges/${id}/favourite`)
  expect((await star(secret.id)).status).toBe(403)
  expect((await star(other.id)).status).toBe(204)
  const { body } = await leo.call('GET', '/challenges')
  expect(body).toHaveLength(2)
  expect(body.find((one: { id: string }) => one.id === mine.id)).toMatchObject({
    isIn: true,
    isFavourite: false,
    players: [{ place: 1, displayName: 'leo' }],
  })
  await leo.call('DELETE', `/challenges/${other.id}/favourite`)
  expect((await leo.call('GET', '/challenges')).body).toHaveLength(1)
})

test('le compte engagé annonce son défi', async () => {
  const leo = await player('leo')
  const { id } = await newChallenge(leo)
  const { body } = await leo.call('GET', '/riot/accounts')
  expect(body[0]).toMatchObject({
    activeRuns: [],
    activeChallenges: [{ id, name: 'Course de janvier' }],
  })
})

describe('TFT', () => {
  const tftRank = (leaguePoints: number) => [
    {
      queueType: 'RANKED_TFT_DOUBLE_UP',
      tier: 'DIAMOND',
      rank: 'I',
      leaguePoints: 1,
    },
    { queueType: 'RANKED_TFT', tier: 'SILVER', rank: 'I', leaguePoints },
  ]
  const serveTft = (
    games: { id: string; placement: number; queue?: number }[],
  ) => {
    const now = Date.now() + 1000
    riot.tftMatchIds.mockResolvedValue(games.map(({ id }) => id))
    riot.tftMatch.mockImplementation((_, id: string) => {
      const found = games.find((one) => one.id === id)
      return Promise.resolve({
        metadata: { match_id: id },
        info: {
          queue_id: found?.queue ?? 1100,
          gameCreation: now,
          game_datetime: now + 1,
          game_length: 0,
          tft_set_number: 19,
          participants: [
            {
              puuid: 'e-leo',
              placement: found?.placement,
              level: 9,
              time_eliminated: 2160.4,
              traits: [
                { name: 'Duo', num_units: 2, style: 1, tier_current: 1 },
                { name: 'Six', num_units: 6, style: 3, tier_current: 2 },
              ],
              units: [
                { character_id: 'Lux', tier: 2, rarity: 1, itemNames: ['a'] },
              ],
            },
          ],
        },
      })
    })
  }

  test('lit le rang et les classées de TFT, pas ceux de LoL', async () => {
    const leo = await player('leo')
    riot.tftLeagues.mockResolvedValue(tftRank(10))
    const { id } = await newChallenge(leo, { game: 'tft' })
    await age(id, HOUR)
    serveTft([
      { id: 'EUW1_T1', placement: 3 },
      { id: 'EUW1_T2', placement: 1, queue: 1160 },
    ])
    riot.tftLeagues.mockResolvedValue(tftRank(42))
    await sync()
    await prisma.$executeRaw`UPDATE "TftGame" SET "startedAt" = "startedAt" - interval '10 minutes', "endedAt" = "endedAt" - interval '10 minutes'`
    const { body } = await leo.call('GET', `/challenges/${id}`)
    expect(body.game).toBe('tft')
    expect(body.players[0]).toMatchObject({
      rank: { tier: 'SILVER', leaguePoints: 42 },
      gain: 32,
      wins: 1,
      losses: 0,
      average: 3,
      unit: { id: 'Lux', games: 1, stars: 2 },
      games: [
        {
          matchId: 'EUW1_T1',
          placement: 3,
          lp: 32,
          level: 9,
          duration: 2160,
          traits: [{ id: 'Six', units: 6 }, { id: 'Duo' }],
        },
      ],
    })
    expect(riot.matchIds).not.toHaveBeenCalled()
    // Le rang LoL du compte ne prend pas celui de TFT.
    expect(
      await prisma.riotAccount.findUnique({ where: { id: leo.accountId } }),
    ).toMatchObject({ tier: null, puuidTft: 'e-leo', puuidElorace: null })
    // Ni la partie connue, ni celle d'une autre file ne sont relues.
    await sync()
    expect(riot.tftMatch).toHaveBeenCalledTimes(2)
  })

  test('changer de jeu se fait avant le début seulement', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo, { startsAt: date(DAY) })
    riot.tftLeagues.mockResolvedValue(tftRank(10))
    const edit = (game: string) =>
      leo.call('PATCH', `/challenges/${id}`, { game })
    expect((await edit('tft')).status).toBe(204)
    const { body } = await leo.call('GET', `/challenges/${id}`)
    expect(body.players[0].rank).toMatchObject({ tier: 'SILVER' })
    await age(id, DAY + HOUR)
    expect((await edit('lol')).body).toEqual({ error: 'defi-lance' })
    // Un champ absent ne remet pas LoL.
    await leo.call('PATCH', `/challenges/${id}`, { name: 'Autre' })
    expect((await leo.call('GET', `/challenges/${id}`)).body.game).toBe('tft')
  })

  test('dit si un compte a déjà joué à TFT', async () => {
    const leo = await player('leo')
    const read = async () => (await leo.call('GET', '/tft/accounts')).body[0]
    expect(await read()).toMatchObject({ tier: null, hasPlayed: false })
    riot.tftMatchIds.mockResolvedValue(['EUW1_9'])
    expect(await read()).toMatchObject({ tier: null, hasPlayed: true })
    riot.tftLeagues.mockRejectedValue(new RiotError(503))
    expect(await read()).toMatchObject({ hasPlayed: null })
  })
})

describe('Twitch', () => {
  const cookies = ({ token }: Player) => ({ '__Host-zychid-session': token })
  const go = (one: Player, url: string, more: Record<string, string> = {}) =>
    app.inject({
      url: `/api${url}`,
      cookies: { ...cookies(one), ...more },
      headers: { host: 'elorace.test' },
    })
  /** Va chez Twitch et revient avec ce code ; sans code, il a refusé. */
  const link = async (one: Player, code?: string) => {
    const start = await go(one, '/twitch/start')
    const state = new URL(start.headers.location ?? '').searchParams.get(
      'state',
    )
    const back = await go(
      one,
      `/twitch/callback?${new URLSearchParams({ state: state ?? '', ...(code && { code }) })}`,
      { '__Host-zychid-twitch': state ?? '' },
    )
    return back.headers.location
  }
  const stream = (channelId: string, over: object = {}) => ({
    channelId,
    login: 'mira_joue',
    game: 'lol',
    title: 'Objectif Platine',
    viewers: 42,
    startedAt: date(-HOUR),
    thumbnail: 'https://image.test/mira.jpg',
    ...over,
  })

  test('relie une chaîne, une seule fois', async () => {
    const [leo, mira] = [await player('leo'), await player('mira')]
    twitch.link.fetchChannel.mockResolvedValue({ id: '1', login: 'leo_tilt' })
    expect(await link(leo)).toBe('/compte?twitch=annulee')
    expect(await link(leo, 'abc')).toBe('/compte?twitch=reliee')
    expect((await leo.call('GET', '/twitch')).body).toEqual({
      canLink: true,
      channel: { login: 'leo_tilt', isShown: true },
    })
    expect(await link(mira, 'abc')).toBe('/compte?twitch=prise&chaine=leo_tilt')
    await leo.call('DELETE', '/twitch')
    expect(await link(mira, 'abc')).toBe('/compte?twitch=reliee')

    twitch.link.fetchChannel.mockRejectedValue(new Error('panne'))
    expect(await link(leo, 'abc')).toBe('/compte?twitch=panne')
    expect((await leo.call('GET', '/twitch')).body.channel).toBeNull()
  })

  test('refuse un retour que le joueur n’a pas demandé', async () => {
    const leo = await player('leo')
    const forged = await go(leo, '/twitch/callback?code=abc&state=faux')
    expect(forged.headers.location).toBe('/compte?twitch=annulee')
    expect(twitch.link.fetchChannel).not.toHaveBeenCalled()
  })

  test('montre le live pendant le défi, sur le jeu du défi', async () => {
    const leo = await player('leo')
    const { id } = await newChallenge(leo, { startsAt: date(DAY) })
    await prisma.twitchChannel.create({
      data: { id: '1', login: 'ancien_nom', userId: leo.id },
    })
    const shown = async () => {
      const page = await leo.call('GET', `/challenges/${id}`)
      const [card] = (await leo.call('GET', '/challenges')).body
      expect(card.players[0].live).toEqual(page.body.players[0].live)
      return page.body.players[0].live
    }
    twitch.streams.mockResolvedValue([stream('1')])
    await live.read()
    expect(twitch.streams).toHaveBeenLastCalledWith([])
    expect(await shown()).toBeNull()

    await age(id, DAY + HOUR)
    await live.read()
    expect(await shown()).toMatchObject({ login: 'mira_joue', viewers: 42 })
    // Le nom de la chaîne a changé chez Twitch.
    expect((await leo.call('GET', '/twitch')).body.channel.login).toBe(
      'mira_joue',
    )

    twitch.streams.mockResolvedValue([stream('1', { game: 'tft' })])
    await live.read()
    expect(await shown()).toBeNull()

    twitch.streams.mockResolvedValue([stream('1')])
    await live.read()
    await leo.call('PATCH', '/twitch', { isShown: false })
    expect(await shown()).toBeNull()
    await live.read()
    expect(twitch.streams).toHaveBeenLastCalledWith([])

    await leo.call('PATCH', '/twitch', { isShown: true })
    await live.read()
    expect(await shown()).not.toBeNull()
    twitch.streams.mockRejectedValue(new Error('panne'))
    await expect(live.read()).rejects.toThrow('panne')
    expect(await shown()).toBeNull()
  })

  test('avec deux comptes, seul le mieux placé est en live', async () => {
    const leo = await player('leo')
    const second = await prisma.riotAccount.create({
      data: {
        gameName: 'smurf',
        tagLine: 'EUW',
        region: 'euw1',
        puuid: 'p-smurf',
        userId: leo.id,
      },
    })
    const { id } = await newChallenge(leo, {
      accountIds: [leo.accountId, second.id],
    })
    await prisma.twitchChannel.create({
      data: { id: '1', login: 'leo_tilt', userId: leo.id },
    })
    twitch.streams.mockResolvedValue([stream('1')])
    await live.read()
    const { players } = (await leo.call('GET', `/challenges/${id}`)).body
    expect(
      players.map((row: { live: object | null }) => Boolean(row.live)),
    ).toEqual([true, false])
  })
})

describe('inviter par pseudo', () => {
  type Row = { displayName: string; state: string; shared: number }
  const search = async (who: Player, id: string, pseudo = '') =>
    (
      await who.call(
        'GET',
        `/challenges/${id}/players?pseudo=${encodeURIComponent(pseudo)}`,
      )
    ).body as Row[]
  const invite = (who: Player, id: string, to: Player) =>
    who.call('PUT', `/challenges/${id}/invitations/${to.id}`)
  const sentBy = async (who: Player, id: string) =>
    (await who.call('GET', `/challenges/${id}/invitations`)).body
  const received = async (who: Player) =>
    (await who.call('GET', '/invitations')).body
  const accept = (who: Player, id: string, teamId?: string) =>
    who.call('POST', `/invitations/${id}/join`, {
      accountIds: [who.accountId],
      teamId,
    })

  test('reçue, vue, acceptée : le joueur n’entre qu’en acceptant', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    // Le lien a expiré : l'invitation par pseudo ne dépend pas de lui.
    const { id } = await newChallenge(mira, { isPublic: false })
    await prisma.challenge.update({
      where: { id },
      data: { inviteExpiresAt: new Date(0) },
    })
    expect(await invite(mira, id, hugo)).toMatchObject({ status: 204 })
    expect(await received(hugo)).toMatchObject([
      { challengeId: id, sender: { displayName: 'Mira' }, players: 1 },
    ])
    expect((await hugo.call('GET', `/challenges/${id}`)).status).toBe(403)
    expect((await hugo.call('GET', `/invitations/${id}`)).body).toMatchObject({
      name: 'Course de janvier',
      isExpired: false,
      challengeId: null,
      personal: { status: 'pending', sender: { displayName: 'Mira' } },
    })
    expect(await sentBy(mira, id)).toMatchObject([
      { displayName: 'Hugo', status: 'pending' },
    ])
    expect(await accept(hugo, id)).toMatchObject({ status: 200, body: { id } })
    expect(await received(hugo)).toEqual([])
    expect(await sentBy(mira, id)).toMatchObject([{ status: 'joined' }])
    expect((await invite(mira, id, hugo)).body.error).toBe('deja-inscrit')

    // Parti, son ancienne invitation ne le fait pas revenir.
    await hugo.call('DELETE', `/challenges/${id}/participants/${hugo.id}`)
    expect((await accept(hugo, id)).status).toBe(410)
    expect(await sentBy(mira, id)).toEqual([])
  })

  test('refuser, changer d’avis, être réinvité', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    const { id } = await newChallenge(mira)
    await invite(mira, id, hugo)
    const refusal = `/invitations/${id}/refusal`
    expect((await hugo.call('PUT', refusal)).status).toBe(204)
    expect(await received(hugo)).toEqual([])
    expect((await accept(hugo, id)).status).toBe(410)
    expect(await sentBy(mira, id)).toMatchObject([{ status: 'declined' }])
    expect((await hugo.call('DELETE', refusal)).status).toBe(204)
    expect(await received(hugo)).toHaveLength(1)
    await hugo.call('PUT', refusal)
    expect(await search(mira, id, 'hug')).toMatchObject([{ state: 'declined' }])
    await invite(mira, id, hugo)
    expect(await received(hugo)).toHaveLength(1)
  })

  test('annulée, elle ne se rouvre pas par un refus annulé', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    const { id } = await newChallenge(mira)
    await invite(mira, id, hugo)
    await mira.call('DELETE', `/challenges/${id}/invitations/${hugo.id}`)
    expect(await received(hugo)).toEqual([])
    expect(await sentBy(mira, id)).toEqual([])
    expect((await hugo.call('GET', `/invitations/${id}`)).body).toMatchObject({
      isExpired: true,
      players: [],
      personal: { status: 'cancelled' },
    })
    expect((await accept(hugo, id)).status).toBe(410)
    expect(
      (await hugo.call('DELETE', `/invitations/${id}/refusal`)).status,
    ).toBe(410)
  })

  test('la recherche : trois lettres, jokers pris au mot, amis d’abord', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    const bo = await player('Bo')
    await player('Hugolin')
    const { id, code } = await newChallenge(mira)
    await join(hugo, code)
    const next = (await newChallenge(mira)).id
    const names = async (pseudo: string) =>
      (await search(mira, next, pseudo)).map(({ displayName }) => displayName)
    expect(await search(mira, next)).toMatchObject([
      { displayName: 'Hugo', shared: 1, state: 'free' },
    ])
    expect(await search(mira, id)).toEqual([])
    expect(await search(mira, id, 'HUG')).toMatchObject([
      { displayName: 'Hugo', state: 'in' },
      { displayName: 'Hugolin', state: 'free', shared: 0 },
    ])
    expect(await names('hu')).toEqual([])
    expect(await names('bo')).toEqual(['Bo'])
    expect(await names('%%%')).toEqual([])
    expect(await names('H_g')).toEqual([])
    expect(await names('mira')).toEqual([])
    // Un inconnu du défi ne peut ni chercher ni inviter.
    expect((await invite(bo, next, hugo)).status).toBe(403)
    expect((await bo.call('GET', `/challenges/${next}/players`)).status).toBe(
      403,
    )
  })

  test('réglages : personne, mes potes, et un joueur bloqué', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    const { id, code } = await newChallenge(mira)
    const next = (await newChallenge(mira)).id
    const allow = (from: string) =>
      hugo.call('PATCH', '/invitation-settings', { from })
    const code409 = { status: 409, body: { error: 'pas-d-invitations' } }

    await allow('nobody')
    expect(await invite(mira, next, hugo)).toMatchObject(code409)
    expect(await search(mira, next, 'hugo')).toMatchObject([
      { state: 'closed' },
    ])
    await allow('friends')
    expect(await invite(mira, next, hugo)).toMatchObject(code409)
    await join(hugo, code)
    expect((await invite(mira, next, hugo)).status).toBe(204)

    await hugo.call('PUT', `/invitations/${next}/block`)
    expect(await received(hugo)).toEqual([])
    const third = (await newChallenge(mira)).id
    expect(await invite(mira, third, hugo)).toMatchObject(code409)
    expect((await hugo.call('GET', '/invitation-settings')).body).toMatchObject(
      {
        from: 'friends',
        blocked: [{ displayName: 'Mira' }],
      },
    )
    await hugo.call('DELETE', `/invitation-settings/blocked/${mira.id}`)
    expect((await invite(mira, third, hugo)).status).toBe(204)
    expect(id).not.toBe(third)
  })

  test('un inscrit invite aussi, et ne touche pas aux invitations des autres', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    const nora = await player('Nora')
    const paul = await player('Paul')
    const { id, code } = await newChallenge(mira)
    await join(hugo, code)
    await invite(mira, id, nora)
    await invite(hugo, id, paul)
    expect(await sentBy(mira, id)).toHaveLength(2)
    expect(await sentBy(hugo, id)).toMatchObject([{ displayName: 'Paul' }])
    await hugo.call('DELETE', `/challenges/${id}/invitations/${nora.id}`)
    expect(await received(nora)).toHaveLength(1)
    // Retiré du défi, ses invitations tombent avec lui.
    await mira.call('DELETE', `/challenges/${id}/participants/${hugo.id}`)
    expect(await received(paul)).toEqual([])
    expect(await received(nora)).toHaveLength(1)
  })

  test('en équipes : complet, l’invitation attend une place', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    const nora = await player('Nora')
    const { id, code } = await newChallenge(mira, {
      startsAt: date(DAY),
      teams: { ...TEAMS, size: 1 },
    })
    const [, second] = await teamsOf(id)
    await invite(mira, id, nora)
    await joinTeam(hugo, code, second?.id)
    expect(await accept(nora, id, second?.id)).toMatchObject({
      status: 409,
      body: { error: 'equipe-pleine' },
    })
    expect(await received(nora)).toHaveLength(1)
    await hugo.call('DELETE', `/challenges/${id}/participants/${hugo.id}`)
    expect((await accept(nora, id, second?.id)).status).toBe(200)
  })

  test('un défi fini ne montre plus ses invitations', async () => {
    const mira = await player('Mira')
    const hugo = await player('Hugo')
    const { id } = await newChallenge(mira)
    await invite(mira, id, hugo)
    await age(id, 31 * DAY)
    expect(await received(hugo)).toEqual([])
    expect((await accept(hugo, id)).body.error).toBe('defi-fini')
    expect((await invite(mira, id, hugo)).body.error).toBe('defi-fini')
  })
})
