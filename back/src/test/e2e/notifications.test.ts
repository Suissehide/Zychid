import { execFileSync } from 'node:child_process'

import type { Prisma } from '../../generated/client'
import { loadConfig } from '../../main/application/config'
import { announceAll } from '../../main/domain/discord/tick'
import { recordNews } from '../../main/domain/elorace/news'
import { createProfiles } from '../../main/domain/elorace/profiles'
import type { RunState } from '../../main/domain/nuzlol/engine'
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
const TOKEN = 'secret_'.repeat(8)
const WEBHOOK = `123456789012345678/${TOKEN}`
const LINK = `https://discord.com/api/webhooks/${WEBHOOK}`
const NEW = { link: LINK, name: '#ranked', timeZone: 'UTC' }

const prisma = createPrisma(databaseUrl)
const discord = { check: jest.fn(), send: jest.fn() }
const champions = () =>
  Promise.resolve({
    version: '1',
    champions: Array.from({ length: 30 }, (_, i) => ({
      id: i + 1,
      key: `C${i + 1}`,
      fr: `C${i + 1}`,
      en: `C${i + 1}`,
    })),
  })
let app: Awaited<ReturnType<typeof buildServer>>

/** Midi demain, pour ne jamais tomber dans les heures calmes. */
const noon = (days = 1) => {
  const date = new Date(Date.now() + days * DAY)
  date.setUTCHours(12, 0, 0, 0)
  return date
}

let address = 0
const player = async (displayName: string, discordId: string) => {
  address += 1
  // Chacun chez soi : les limites de débit ne se mélangent pas.
  const remoteAddress = `10.0.0.${address}`
  const user = await prisma.user.create({
    data: {
      displayName,
      identities: { create: { provider: 'discord', subject: discordId } },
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
      remoteAddress,
      cookies: { '__Host-zychid-session': token },
      headers: { host: 'elorace.test', origin: SITE },
    })
    return {
      status: response.statusCode,
      raw: response.body,
      body: response.body ? response.json() : null,
    }
  }
  return { id: user.id, accountId: user.accounts[0]?.id ?? '', call }
}
type Player = Awaited<ReturnType<typeof player>>

/** Un défi commencé hier, avec ses joueurs dans l'ordre. */
const newChallenge = async (
  players: Player[],
  over: Partial<Prisma.ChallengeUncheckedCreateInput> = {},
) => {
  const startsAt = (over.startsAt as Date) ?? new Date(Date.now() - DAY)
  const { id } = await prisma.challenge.create({
    data: {
      name: 'La revanche',
      startsAt,
      endsAt: noon(20),
      maxGames: 100,
      rankBy: 'final',
      isPublic: false,
      inviteCode: `code-${Math.random()}`,
      inviteExpiresAt: noon(5),
      ownerId: players[0]?.id ?? '',
      participants: {
        create: players.map((one) => ({
          userId: one.id,
          joinedAt: startsAt,
          accounts: { create: { accountId: one.accountId } },
        })),
      },
      ...over,
    },
  })
  return id
}

let clock = 0
/** Une nouvelle lecture de Riot : tous en Or III, à ces LP. */
const read = async (id: string, ranks: [Player, number][]) => {
  clock += 1
  await prisma.rankReading.createMany({
    data: ranks.map(([{ accountId }, leaguePoints]) => ({
      accountId,
      at: new Date(Date.now() - HOUR + clock * 1000),
      tier: 'GOLD',
      division: 'III',
      leaguePoints,
    })),
  })
  await recordNews(prisma, id, false)
}
const newsOf = async (who: Player) =>
  (await who.call('GET', '/news')).body as Record<string, unknown>[]
const announce = (now = noon()) =>
  announceAll(prisma, discord, champions, fail, now)
const fail = (error: unknown) => {
  throw error
}
const sent = () =>
  discord.send.mock.calls.map(([, message]) => message.title as string)

beforeAll(async () => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
  app = await buildServer({
    config: loadConfig({ DATABASE_URL: databaseUrl, SITE_ORIGINS: SITE }),
    prisma,
    oauth: {},
    discord,
    champions,
    tft: () => Promise.reject(new Error('inutile ici')),
    items: () => Promise.reject(new Error('inutile ici')),
    profiles: createProfiles(prisma, undefined, () => undefined),
  })
}, 60_000)
beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE "User", "Invite" CASCADE`
  clock = 0
  discord.check.mockReset().mockResolvedValue(true)
  discord.send.mockReset().mockResolvedValue(true)
})
afterAll(async () => {
  await app.close()
  await prisma.$disconnect()
})

describe('pendant que t’étais pas là', () => {
  test('un dépassement pour l’un, un nouveau premier pour les autres', async () => {
    const [mira, hugo, nora] = [
      await player('Mira', '1'),
      await player('Hugo', '2'),
      await player('Nora', '3'),
    ]
    const id = await newChallenge([mira, hugo, nora])
    await read(id, [
      [mira, 50],
      [hugo, 40],
      [nora, 30],
    ])
    // La première lecture sert de départ.
    expect(await newsOf(hugo)).toEqual([])
    await read(id, [[hugo, 70]])
    expect(await newsOf(hugo)).toMatchObject([
      { kind: 'passed', name: 'Mira', place: 1, challenge: 'La revanche' },
    ])
    expect(await newsOf(nora)).toMatchObject([
      { kind: 'lead', name: 'Hugo', gap: 40, isBack: false },
    ])
    // Elle repasse devant : l'ancien dépassement n'est plus vrai.
    await read(id, [[mira, 90]])
    expect(await newsOf(hugo)).toMatchObject([
      { kind: 'lead', name: 'Mira', gap: 20, isBack: true },
    ])
    expect(await newsOf(mira)).toMatchObject([{ kind: 'passed', place: 1 }])
    // Sans changement, rien de plus.
    await read(id, [[mira, 95]])
    expect(await newsOf(nora)).toHaveLength(1)
  })

  test('en équipes, chaque membre apprend le dépassement de l’équipe', async () => {
    const [mira, hugo] = [await player('Mira', '1'), await player('Hugo', '2')]
    const id = await newChallenge([mira, hugo], {
      teamSize: 1,
      rankBy: 'progress',
    })
    for (const [order, [who, name, emblem]] of (
      [
        [mira, 'Les Hardstuck', 'hourglass'],
        [hugo, 'Rang 5', 'checker'],
      ] as const
    ).entries()) {
      const { id: teamId } = await prisma.team.create({
        data: { challengeId: id, name, emblem, order },
      })
      await prisma.participant.update({
        where: { challengeId_userId: { challengeId: id, userId: who.id } },
        data: { teamId },
      })
    }
    await read(id, [
      [mira, 10],
      [hugo, 10],
    ])
    await read(id, [[mira, 20]])
    await read(id, [[hugo, 40]])
    expect(await newsOf(hugo)).toMatchObject([
      { kind: 'passed', isTeam: true, name: 'Les Hardstuck', place: 1 },
    ])
    expect(await newsOf(mira)).toMatchObject([
      { kind: 'lead', isTeam: true, name: 'Rang 5', gap: 20 },
    ])
  })

  test('les réponses aux invitations, et un refus annulé', async () => {
    const [mira, hugo, paul] = [
      await player('Mira', '1'),
      await player('Hugo', '2'),
      await player('Paul', '3'),
    ]
    const id = await newChallenge([mira])
    for (const { id: userId } of [hugo, paul]) {
      await mira.call('PUT', `/challenges/${id}/invitations/${userId}`)
    }
    await hugo.call('POST', `/invitations/${id}/join`, {
      accountIds: [hugo.accountId],
    })
    await paul.call('PUT', `/invitations/${id}/refusal`)
    await paul.call('PUT', `/invitations/${id}/refusal`)
    expect(await newsOf(mira)).toMatchObject([
      { kind: 'declined', name: 'Paul' },
      { kind: 'accepted', name: 'Hugo', players: 2 },
    ])
    await paul.call('DELETE', `/invitations/${id}/refusal`)
    expect(await newsOf(mira)).toMatchObject([{ kind: 'accepted' }])
  })

  test('les nouvelles restent pendant la visite, puis laissent la place', async () => {
    const [mira, hugo] = [await player('Mira', '1'), await player('Hugo', '2')]
    const id = await newChallenge([mira, hugo])
    const add = (at: Date) =>
      prisma.news.create({
        data: { userId: hugo.id, challengeId: id, kind: 'lead', at },
      })
    const wentAway = (hours: number) =>
      prisma.user.update({
        where: { id: hugo.id },
        data: { homeSeenAt: new Date(Date.now() - hours * HOUR) },
      })
    await add(new Date(Date.now() - 5 * HOUR))
    expect(await newsOf(hugo)).toHaveLength(1)
    expect(await newsOf(hugo)).toHaveLength(1)
    await wentAway(2)
    expect(await newsOf(hugo)).toEqual([])
    await add(new Date())
    expect(await newsOf(hugo)).toHaveLength(1)

    await hugo.call('PATCH', '/notification-settings', { showNews: false })
    expect(await newsOf(hugo)).toEqual([])
    expect((await hugo.call('GET', '/notification-settings')).body).toEqual({
      showNews: false,
      discordMentions: true,
      hasDiscord: true,
    })
    // Sorti d'un défi privé, on n'en apprend plus rien.
    await hugo.call('PATCH', '/notification-settings', { showNews: true })
    await hugo.call('DELETE', `/challenges/${id}/participants/${hugo.id}`)
    expect(await newsOf(hugo)).toEqual([])
  })
})

describe('salon Discord', () => {
  const setUp = async (over = {}) => {
    const [mira, hugo] = [
      await player('Mira', '1001'),
      await player('Hugo', '1002'),
    ]
    const id = await newChallenge([mira, hugo], over)
    const url = `/challenges/${id}/discord`
    expect((await mira.call('PUT', url, NEW)).status).toBe(204)
    return { mira, hugo, id, url }
  }

  test('le lien ne ressort jamais, ni pour l’orga ni pour les autres', async () => {
    const { mira, hugo, id, url } = await setUp({ isPublic: true })
    expect(discord.check).toHaveBeenCalledWith(WEBHOOK)
    const mine = await mira.call('GET', url)
    expect(mine.body.channel).toMatchObject({
      name: 'ranked',
      linkedBy: 'Mira',
      isBroken: false,
      events: ['start', 'lastDay', 'leader', 'result'],
      isQuiet: true,
      mentions: false,
    })
    for (const who of [mira, hugo]) {
      for (const path of [url, `/challenges/${id}`, '/challenges', '/me']) {
        expect((await who.call('GET', path)).raw).not.toContain('secret_')
      }
    }
    // Un joueur voit le nom du salon, un visiteur rien du tout.
    expect((await hugo.call('GET', `/challenges/${id}`)).body.discord).toBe(
      'ranked',
    )
    const visitor = await player('Nora', '1003')
    const seen = await visitor.call('GET', `/challenges/${id}`)
    expect(seen.body.discord).toBeNull()
  })

  test('seul l’orga règle, teste et délie', async () => {
    const { mira, hugo, url } = await setUp()
    for (const [method, path, body] of [
      ['GET', url],
      ['PUT', url, NEW],
      ['PATCH', url, { mentions: true }],
      ['DELETE', url],
      ['POST', `${url}/test`],
    ] as const) {
      expect((await hugo.call(method, path, body)).status).toBe(403)
    }
    expect((await mira.call('POST', `${url}/test`)).status).toBe(204)
    expect(discord.send).toHaveBeenCalledWith(
      WEBHOOK,
      expect.objectContaining({ username: 'Elorace', title: 'Ça marche' }),
    )
    await mira.call('PATCH', url, { events: ['start'], isQuiet: false })
    expect((await mira.call('GET', url)).body.channel).toMatchObject({
      events: ['start'],
      isQuiet: false,
    })
    expect((await mira.call('PATCH', url, { events: ['death'] })).status).toBe(
      400,
    )
    await mira.call('DELETE', url)
    expect((await mira.call('GET', url)).body).toEqual({ channel: null })
  })

  test('refuse un mauvais lien, et dit quand Discord est en panne', async () => {
    const mira = await player('Mira', '1')
    const url = `/challenges/${await newChallenge([mira])}/discord`
    const link = (over = {}) => mira.call('PUT', url, { ...NEW, ...over })
    expect(await link({ link: 'https://discord.gg/abcdef' })).toMatchObject({
      status: 400,
      body: { error: 'lien-discord' },
    })
    expect(discord.check).not.toHaveBeenCalled()
    discord.check.mockResolvedValueOnce(false)
    expect((await link()).body.error).toBe('webhook')
    discord.check.mockRejectedValueOnce(new Error('panne'))
    expect((await link()).status).toBe(502)
    expect((await link({ timeZone: 'Mars/Olympus' })).status).toBe(400)
  })

  test('le début, une seule fois', async () => {
    const startsAt = new Date(noon().getTime() - HOUR)
    const { id } = await setUp({ startsAt })
    await announce(new Date(startsAt.getTime() - 1000))
    expect(sent()).toEqual([])
    await announce()
    await announce()
    expect(sent()).toEqual(['C’est parti'])
    expect(discord.send.mock.calls[0]?.[1]).toMatchObject({
      text: expect.stringContaining('2 joueurs, 100 parties max'),
      link: { url: `${SITE}/defis/${id}` },
    })
  })

  test('un nouveau premier, un message par heure, avec les joueurs cités', async () => {
    const { mira, hugo, id, url } = await setUp()
    await mira.call('PATCH', url, { mentions: true })
    await read(id, [
      [mira, 50],
      [hugo, 40],
    ])
    await announce()
    // Celui qui menait déjà n'est pas une nouvelle.
    expect(sent()).toEqual([])
    await read(id, [[hugo, 60]])
    await announce()
    expect(discord.send.mock.calls[0]?.[1]).toMatchObject({
      title: 'Hugo prend la 1re place',
      text: 'Or III, 60 LP. Mira est à 10 LP derrière.',
      content: '<@1002> <@1001>',
      mentions: ['1002', '1001'],
    })
    await read(id, [[mira, 80]])
    await announce(new Date(noon().getTime() + HOUR / 2))
    expect(sent()).toHaveLength(1)
    // Chacun peut refuser d'être cité.
    await hugo.call('PATCH', '/notification-settings', {
      discordMentions: false,
    })
    await announce(new Date(noon().getTime() + HOUR))
    expect(discord.send.mock.calls[1]?.[1]).toMatchObject({
      title: 'Mira prend la 1re place',
      mentions: ['1001'],
    })
  })

  test('la nuit attend le matin, sauf si l’orga l’a coupé', async () => {
    const { mira, hugo, id, url } = await setUp()
    await read(id, [
      [mira, 50],
      [hugo, 40],
    ])
    await announce()
    await read(id, [[hugo, 60]])
    const night = new Date(noon(2).getTime() - 9 * HOUR)
    await announce(night)
    expect(sent()).toEqual([])
    await announce(new Date(noon(2).getTime() - 3 * HOUR))
    expect(sent()).toEqual(['Hugo prend la 1re place'])
    await mira.call('PATCH', url, { isQuiet: false })
    await read(id, [[mira, 90]])
    await announce(new Date(noon(3).getTime() - 9 * HOUR))
    expect(sent()).toHaveLength(2)
  })

  test('la fin approche, puis le résultat', async () => {
    const endsAt = new Date(noon(3).getTime() + 11 * HOUR)
    const { mira, hugo, id } = await setUp({ endsAt })
    await read(id, [
      [mira, 50],
      [hugo, 40],
    ])
    const eve = new Date(noon(2).getTime() + 6 * HOUR)
    await announce(eve)
    await announce(new Date(eve.getTime() + HOUR))
    expect(sent()).toEqual(['Ça finit demain'])
    expect(discord.send.mock.calls[0]?.[1].text).toContain(
      '**1** Mira, Or III, 50 LP\n**2** Hugo, Or III, 40 LP',
    )
    await prisma.challenge.update({ where: { id }, data: { closedAt: endsAt } })
    await announce(noon(4))
    await announce(noon(4))
    expect(sent()).toEqual(['Ça finit demain', 'GG Mira, 1re place sur 2'])
  })

  test('un refus arrête les envois ; une panne non', async () => {
    const startsAt = new Date(noon().getTime() - HOUR)
    const { mira, url } = await setUp({ startsAt })
    discord.send.mockRejectedValueOnce(new Error('Discord a répondu 429'))
    const errors: unknown[] = []
    await announceAll(
      prisma,
      discord,
      champions,
      (error) => errors.push(error),
      noon(),
    )
    expect(errors).toHaveLength(1)
    discord.send.mockResolvedValue(false)
    await announce()
    await announce()
    expect(discord.send).toHaveBeenCalledTimes(2)
    const { body } = await mira.call('GET', url)
    expect(body.channel.isBroken).toBe(true)
    expect((await mira.call('POST', `${url}/test`)).body.error).toBe(
      'salon-discord',
    )
    // Un autre salon relié, tout repart.
    await mira.call('PUT', url, { ...NEW, name: 'autre' })
    const { body: fixed } = await mira.call('GET', url)
    expect(fixed.channel).toMatchObject({ name: 'autre', isBroken: false })
  })
})

describe('messages d’un run', () => {
  const member = (championId: number) => ({
    championId,
    loyalty: 10,
    energy: 5,
    rest: 0,
  })
  const state = (over: Partial<RunState>): RunState => ({
    team: [1, 2, 3, 4, 5].map(member),
    storage: [],
    fallen: [],
    games: 3,
    wins: 2,
    captures: 0,
    roulette: false,
    pending: [],
    moves: [],
    ...over,
  })
  const save = (id: string, next: RunState, endedAt: Date | null = null) =>
    prisma.run.update({
      where: { id },
      data: { state: next as unknown as Prisma.InputJsonValue, endedAt },
    })
  const addGame = (runId: string, number: number, events: object[]) =>
    prisma.runGame.create({
      data: {
        runId,
        matchId: `m${number}`,
        number,
        championId: 1,
        win: false,
        remake: false,
        kills: 0,
        deaths: 0,
        assists: 0,
        duration: 1800,
        endedAt: new Date(),
        cs: 0,
        events: events as Prisma.InputJsonValue,
      },
    })

  test('une mort, une capture une fois tirée, puis la fin', async () => {
    const [mira, hugo] = [await player('Mira', '1'), await player('Hugo', '2')]
    const { id } = await prisma.run.create({
      data: {
        name: 'Zen',
        userId: mira.id,
        isPublic: true,
        queues: [420],
        captureOn: 'kills',
        starters: [1, 2, 3, 4, 5],
        state: state({}) as unknown as Prisma.InputJsonValue,
      },
    })
    const url = `/runs/${id}/discord`
    expect((await hugo.call('PUT', url, NEW)).status).toBe(404)
    await mira.call('PUT', url, NEW)
    expect((await mira.call('GET', url)).body.channel.events).toEqual([
      'death',
      'over',
    ])
    await mira.call('PATCH', url, { events: ['death', 'over', 'capture'] })

    const fallen = [{ championId: 1, cause: 'died' as const, game: 4 }]
    const team = [2, 3, 4, 5].map(member)
    await addGame(id, 4, [{ type: 'died', championId: 1 }])
    // La roulette a un gagnant caché : il ne doit pas être annoncé.
    await save(id, state({ team, fallen, games: 4, pending: [9] }))
    await announce()
    await announce()
    expect(discord.send).toHaveBeenCalledTimes(1)
    expect(discord.send.mock.calls[0]?.[1]).toMatchObject({
      username: 'Nuzlol',
      title: 'RIP C1',
      text: 'Mira a perdu sa partie avec ce champion. Il lui reste 4 champions en vie.',
      image: expect.stringContaining('/C1.png'),
    })
    await save(id, state({ team: [...team, member(9)], fallen, games: 4 }))
    await announce()
    expect(sent()).toEqual(['RIP C1', 'C9 change de camp'])

    await addGame(id, 5, [{ type: 'died', championId: 2 }, { type: 'over' }])
    const all = [...fallen, { championId: 2, cause: 'died' as const, game: 5 }]
    await save(id, state({ team: [], fallen: all, games: 5 }), new Date())
    await announce(new Date(Math.max(Date.now(), noon(0).getTime())))
    await announce()
    expect(sent().slice(2)).toEqual(['GG Mira, run terminé'])
    expect(discord.send.mock.calls[2]?.[1].text).toContain(
      'Dernier champion debout : C2.',
    )
  })
})
