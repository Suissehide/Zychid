// API des tests de parcours : le vrai serveur et une vraie base, mais un faux Riot et de faux Discord et Google.
import { execFileSync } from 'node:child_process'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { loadConfig } from '../../main/application/config'
import { announceAll } from '../../main/domain/discord/tick'
import { createLive } from '../../main/domain/elorace/live'
import { createProfiles } from '../../main/domain/elorace/profiles'
import { syncChallenge } from '../../main/domain/elorace/sync'
import { stateOf, syncRun } from '../../main/domain/nuzlol/runs'
import { openSession } from '../../main/domain/sessions'
import type { DiscordMessage } from '../../main/infra/discord/client'
import type {
  OAuthClient,
  ProviderName,
} from '../../main/infra/oauth/providers'
import { createPrisma } from '../../main/infra/orm/prisma'
import type { Stream } from '../../main/infra/twitch/client'
import { SESSION } from '../../main/interfaces/http/cookies'
import { buildServer } from '../../main/interfaces/http/server'
import { CHAMPIONS } from './champions'
import { createFakeRiot } from './riot'
import { TFT_SET } from './tft'

const config = loadConfig()
if (!new URL(config.databaseUrl).pathname.endsWith('_test')) {
  throw new Error('DATABASE_URL doit nommer une base en _test')
}
execFileSync('npx', ['prisma', 'migrate', 'deploy'], { stdio: 'pipe' })
const prisma = createPrisma(config.databaseUrl)
await prisma.$executeRaw`TRUNCATE "User", "Invite" CASCADE`

const riot = createFakeRiot()
const here = `http://${config.host}:${config.port}`

/** Le code rendu par la fausse page de connexion est le pseudo saisi. */
const fakeOAuth = (provider: ProviderName): OAuthClient => ({
  authorizeUrl: ({ redirectUri, state }) =>
    `${here}/test/oauth?${new URLSearchParams({ provider, redirectUri, state })}`,
  fetchProfile: ({ code }) =>
    code === 'panne'
      ? Promise.reject(new Error('Panne demandée par le test'))
      : Promise.resolve({ subject: code, displayName: code, avatarUrl: null }),
})

/** Les lives en cours, par nom de chaîne ; l'identifiant d'une chaîne est son nom. */
const streams = new Map<string, Stream>()
const live = createLive(prisma, {
  link: {
    authorizeUrl: ({ redirectUri, state }) =>
      `${here}/test/oauth?${new URLSearchParams({ provider: 'Twitch', redirectUri, state })}`,
    fetchChannel: ({ code }) =>
      code === 'panne'
        ? Promise.reject(new Error('Panne demandée par le test'))
        : Promise.resolve({ id: code, login: code }),
  },
  streams: (ids) => Promise.resolve(ids.flatMap((id) => streams.get(id) ?? [])),
})

/** Le dernier e-mail reçu à chaque adresse. */
const mails = new Map<string, string>()

/** Les salons Discord : ce qu'ils ont reçu, et ceux dont le webhook a été supprimé. */
const salons = new Map<string, DiscordMessage[]>()
const deleted = new Set<string>()
const discord = {
  check: (webhook: string) => Promise.resolve(!deleted.has(webhook)),
  send: (webhook: string, message: DiscordMessage) => {
    if (deleted.has(webhook)) {
      return Promise.resolve(false)
    }
    salons.set(webhook, [...(salons.get(webhook) ?? []), message])
    return Promise.resolve(true)
  },
}
const champions = () => Promise.resolve(CHAMPIONS)

const quote = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')

const oauthPage = (redirectUri: string, state: string, provider: string) => `
<!doctype html><title>Faux ${provider}</title>
<form action="${quote(redirectUri)}">
  <input type="hidden" name="state" value="${quote(state)}">
  <label>Pseudo <input name="code"></label>
  <button>Autoriser</button>
</form>
<a href="${quote(`${redirectUri}?${new URLSearchParams({ state, error: 'access_denied' })}`)}">Refuser</a>`

const rank = z.object({
  tier: z.string(),
  division: z.string(),
  leaguePoints: z.number(),
})
const ids = z.array(z.number()).optional()
const byId = { schema: { params: z.object({ id: z.uuid() }) } }
const warn = (error: unknown) => console.warn(String(error))

const testRoutes: FastifyPluginAsyncZod = (app) => {
  app.get(
    '/oauth',
    {
      schema: {
        querystring: z.object({
          provider: z.string(),
          redirectUri: z.url(),
          state: z.string(),
        }),
      },
    },
    ({ query }, reply) =>
      reply
        .type('text/html; charset=utf-8')
        .send(oauthPage(query.redirectUri, query.state, query.provider)),
  )

  /** Un joueur déjà inscrit, avec ses comptes Riot liés. */
  app.post(
    '/players',
    {
      schema: {
        body: z.object({
          name: z.string(),
          accounts: z.array(z.string()),
        }),
      },
    },
    async ({ body }) => {
      const user = await prisma.user.create({
        data: {
          displayName: body.name,
          identities: { create: { provider: 'discord', subject: body.name } },
          accounts: {
            create: body.accounts.map((riotId) => {
              const [gameName = '', tagLine = ''] = riotId.split('#')
              const { tier, division, leaguePoints } =
                riot.get(riotId).rank ?? {}
              return {
                puuid: riotId.toLowerCase(),
                gameName,
                tagLine,
                region: 'euw1',
                tier,
                division,
                leaguePoints,
              }
            }),
          },
        },
      })
      return {
        id: user.id,
        cookie: SESSION,
        token: await openSession(prisma, user.id),
      }
    },
  )

  /** Ouvre la boîte aux lettres d'une adresse. */
  app.post(
    '/mail',
    { schema: { body: z.object({ to: z.string() }) } },
    ({ body }) => ({ text: mails.get(body.to) ?? '' }),
  )

  app.post('/invites', async () => {
    const code = `test-${Math.random().toString(36).slice(2)}`
    await prisma.invite.create({
      data: { code, maxUses: 1, expiresAt: new Date(Date.now() + 3_600_000) },
    })
    return { code }
  })

  /** Change ce que Riot répond pour un compte. */
  app.post(
    '/riot',
    {
      schema: {
        body: z.object({
          riotId: z.string(),
          icon: z.number().optional(),
          rank: rank.nullish(),
          flexRank: rank.nullish(),
          tftRank: rank.nullish(),
          isDown: z.boolean().optional(),
        }),
      },
    },
    ({ body: { riotId, ...change } }) => {
      Object.assign(riot.get(riotId), change)
      return {}
    },
  )

  app.post(
    '/games',
    {
      schema: {
        body: z.object({
          riotId: z.string(),
          queue: z.number().optional(),
          championId: z.number(),
          win: z.boolean(),
          remake: z.boolean().optional(),
          kills: ids,
          assists: ids,
          deaths: z.number().optional(),
          mates: z.array(z.string()).optional(),
        }),
      },
    },
    ({ body: { riotId, ...game } }) => ({ matchId: riot.play(riotId, game) }),
  )

  /** Un joueur a relié sa chaîne et commence un live, ou l'arrête. */
  app.post(
    '/twitch',
    {
      schema: {
        body: z.object({
          userId: z.uuid(),
          login: z.string(),
          game: z.enum(['lol', 'tft']).nullable(),
          title: z.string().default('Objectif Platine'),
          viewers: z.number().default(42),
          minutes: z.number().default(80),
          thumbnail: z.string().default(''),
        }),
      },
    },
    async ({ body: { userId, login, game, minutes, ...rest } }) => {
      await prisma.twitchChannel.upsert({
        where: { userId },
        create: { id: login, login, userId },
        update: {},
      })
      streams.delete(login)
      if (game) {
        const startedAt = new Date(Date.now() - minutes * 60_000).toISOString()
        streams.set(login, {
          ...rest,
          channelId: login,
          login,
          game,
          startedAt,
        })
      }
      await live.read()
      return {}
    },
  )

  /** Une partie TFT, où peuvent se croiser plusieurs joueurs. */
  app.post(
    '/tft-games',
    {
      schema: {
        body: z.object({
          queue: z.number().optional(),
          set: z.number().optional(),
          players: z.array(
            z.object({
              riotId: z.string(),
              placement: z.number(),
              trait: z.string().optional(),
            }),
          ),
        }),
      },
    },
    ({ body }) => ({ matchId: riot.playTft(body) }),
  )

  /** L'icône demandée au joueur, qu'il mettrait dans son client LoL. */
  app.post(
    '/icon',
    { schema: { body: z.object({ riotId: z.string() }) } },
    async ({ body }) => {
      const { iconId } = await prisma.riotClaim.findFirstOrThrow({
        where: { puuid: body.riotId.toLowerCase() },
      })
      riot.get(body.riotId).icon = iconId
      return {}
    },
  )

  /** Lecture automatique, celle que le serveur fait toutes les cinq minutes. */
  app.post('/runs/:id/read', byId, async ({ params }) => {
    await syncRun(prisma, riot.nuzlol, params.id, warn)
    return {}
  })

  /** La roulette sort au hasard : ici, la prochaine partie la met en jeu, ou pas. */
  app.post(
    '/runs/:id/roulette',
    { schema: { ...byId.schema, body: z.object({ isOn: z.boolean() }) } },
    async ({ params, body }) => {
      const run = await prisma.run.findUniqueOrThrow({ where: params })
      await prisma.run.update({
        where: params,
        data: { state: { ...stateOf(run), roulette: body.isOn } as object },
      })
      return {}
    },
  )

  /** Ce qu'un salon a reçu ; il peut aussi être supprimé chez Discord. */
  app.post(
    '/discord',
    {
      schema: {
        body: z.object({
          webhook: z.string(),
          isDeleted: z.boolean().optional(),
        }),
      },
    },
    ({ body: { webhook, isDeleted } }) => {
      if (isDeleted) {
        deleted.add(webhook)
      }
      return { messages: salons.get(webhook) ?? [] }
    },
  )

  /** L'envoi que le serveur fait chaque minute, à l'heure voulue. */
  app.post(
    '/announce',
    { schema: { body: z.object({ at: z.iso.datetime() }) } },
    async ({ body }) => {
      await announceAll(prisma, discord, champions, warn, new Date(body.at))
      return {}
    },
  )

  /** Des heures passent depuis la dernière visite du joueur, et depuis ce qu'il y a lu. */
  app.post(
    '/absence',
    { schema: { body: z.object({ userId: z.uuid(), hours: z.number() }) } },
    async ({ body: { userId, hours } }) => {
      const at = new Date(Date.now() - hours * 3_600_000)
      await prisma.user.update({
        where: { id: userId },
        data: { homeSeenAt: at },
      })
      await prisma.news.updateMany({ where: { userId }, data: { at } })
      return {}
    },
  )

  app.post('/challenges/:id/read', byId, async ({ params }) => {
    const { id } = params
    await syncChallenge(prisma, riot.elorace, id, warn)
    return {}
  })

  /** Recule tout le défi dans le temps, avec ses inscrits, leurs rangs et leurs parties. */
  app.post(
    '/challenges/:id/age',
    { schema: { ...byId.schema, body: z.object({ days: z.number() }) } },
    async ({ params: { id }, body }) => {
      const shift = `${body.days} days`
      const accounts = await prisma.challengeAccount.findMany({
        where: { participant: { challengeId: id } },
      })
      const accountIds = accounts.map(({ accountId }) => accountId)
      await prisma.$transaction([
        prisma.$executeRaw`UPDATE "Challenge" SET "startsAt" = "startsAt" - ${shift}::interval, "endsAt" = "endsAt" - ${shift}::interval, "triedAt" = NULL WHERE id = ${id}`,
        prisma.$executeRaw`UPDATE "Participant" SET "joinedAt" = "joinedAt" - ${shift}::interval WHERE "challengeId" = ${id}`,
        prisma.$executeRaw`UPDATE "RankReading" SET at = at - ${shift}::interval WHERE "accountId" = ANY(${accountIds})`,
        prisma.$executeRaw`UPDATE "TftGame" SET "startedAt" = "startedAt" - ${shift}::interval, "endedAt" = "endedAt" - ${shift}::interval WHERE "accountId" = ANY(${accountIds})`,
        prisma.$executeRaw`UPDATE "RankedGame" SET "startedAt" = "startedAt" - ${shift}::interval, "endedAt" = "endedAt" - ${shift}::interval WHERE "accountId" = ANY(${accountIds})`,
      ])
      return {}
    },
  )

  return Promise.resolve()
}

/** Des noms figés : les tests tournent sans Internet. */
const ITEMS = [
  { id: 3078, fr: 'Force de la trinité', en: 'Trinity Force' },
  { id: 3047, fr: 'Coques en acier renforcé', en: 'Plated Steelcaps' },
]
const app = await buildServer(
  {
    config,
    prisma,
    oauth: { discord: fakeOAuth('discord'), google: fakeOAuth('google') },
    sendMail: ({ to, text }) => {
      mails.set(to, text)
      return Promise.resolve()
    },
    discord,
    champions,
    tft: () => Promise.resolve(TFT_SET),
    items: () => Promise.resolve(ITEMS),
    profiles: createProfiles(prisma, riot.elorace, warn, 0),
    riot: riot.nuzlol,
    riotElorace: riot.elorace,
    live,
  },
  // Chaque test se présente avec sa propre adresse, pour garder les vraies limites de débit.
  { trustProxy: true, logger: { level: 'error' } },
)
await app.register(testRoutes, { prefix: '/test' })
await app.listen({ host: config.host, port: config.port })
