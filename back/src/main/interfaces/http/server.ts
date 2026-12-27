import cookie from '@fastify/cookie'
import rateLimit from '@fastify/rate-limit'
import type { Champions, Items } from '@zychid/riot/champions'
import type { RiotClient } from '@zychid/riot/client'
import type { TftSets } from '@zychid/riot/tft'
import Fastify, { type FastifyServerOptions } from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'

import type { Config } from '../../application/config'
import type { Live } from '../../domain/elorace/live'
import type { Profiles } from '../../domain/elorace/profiles'
import type { RiotClients } from '../../domain/elorace/sources'
import { Refusal } from '../../domain/errors'
import type { DiscordClient } from '../../infra/discord/client'
import type { SendMail } from '../../infra/mail/mailer'
import type { OAuthClients } from '../../infra/oauth/providers'
import type { PrismaClient } from '../../infra/orm/prisma'
import { authRoutes } from './auth.routes'
import { challengeRoutes, publicChallengeRoutes } from './challenge.routes'
import { discordRoutes } from './discord.routes'
import { groupRoutes } from './group.routes'
import { invitationRoutes } from './invitation.routes'
import { meRoutes } from './me.routes'
import { newsRoutes } from './news.routes'
import { passwordRoutes } from './password.routes'
import { profileRoutes, publicProfileRoutes } from './profile.routes'
import { publicRoutes } from './public.routes'
import { riotRoutes } from './riot.routes'
import { runRoutes } from './run.routes'
import { requireSession } from './session'
import { twitchRoutes } from './twitch.routes'

export interface Deps {
  config: Config
  prisma: PrismaClient
  oauth: OAuthClients
  /** Absent sans serveur d'envoi : pas de « mot de passe oublié ». */
  sendMail?: SendMail
  discord: DiscordClient
  champions: Champions
  tft: TftSets
  items: Items
  profiles: Profiles
  /** Absents sans clé d'API. */
  riot?: RiotClient
  riotElorace?: RiotClients
  /** Absent sans identifiants Twitch. */
  live?: Live
}

declare module 'fastify' {
  interface FastifyRequest {
    /** Adresse du site appelé, toujours l'une de SITE_ORIGINS. */
    siteOrigin: string
  }
}

export async function buildServer(
  deps: Deps,
  options: FastifyServerOptions = {},
) {
  const { config, prisma } = deps
  // En production, le back n'est joignable que derrière le proxy.
  const app = Fastify({ trustProxy: config.isProduction, ...options })
  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof Refusal) {
      return reply.code(error.status).send({ error: error.code })
    }
    const { statusCode = 500 } = error as { statusCode?: number }
    if (statusCode >= 500) {
      request.log.error(error)
    }
    if (statusCode === 429) {
      return reply.code(429).send({ error: 'trop-vite' })
    }
    return reply
      .code(statusCode)
      .send({ error: statusCode >= 500 ? 'interne' : 'requete' })
  })

  await app.register(cookie)
  await app.register(rateLimit, { max: 300, timeWindow: '1 minute' })

  app.get('/health', async () => {
    await prisma.$queryRaw`SELECT 1`
    return { status: 'ok' }
  })

  const siteByHost = new Map(
    config.siteOrigins.map((origin) => [new URL(origin).host, origin]),
  )

  await app.register(
    async (api) => {
      api.decorateRequest('siteOrigin', '')
      api.addHook('onRequest', (request, reply, done) => {
        const site = siteByHost.get(request.host)
        if (!site) {
          reply.code(421).send({ error: 'site-inconnu' })
          return
        }
        request.siteOrigin = site
        // SameSite ne protège pas des autres sous-domaines de qwetle.fr.
        const { origin } = request.headers
        const isRead = request.method === 'GET' || request.method === 'HEAD'
        if (!isRead && origin !== site) {
          reply.code(403).send({ error: 'origine' })
          return
        }
        done()
      })
      await api.register(authRoutes(deps))
      await api.register(passwordRoutes(deps))
      await api.register(publicRoutes(deps))
      await api.register(publicChallengeRoutes(deps))
      await api.register(publicProfileRoutes(deps))
      await api.register(async (signedIn) => {
        requireSession(signedIn, prisma)
        await signedIn.register(meRoutes(deps))
        await signedIn.register(riotRoutes(deps))
        await signedIn.register(runRoutes(deps))
        await signedIn.register(groupRoutes(deps))
        await signedIn.register(challengeRoutes(deps))
        await signedIn.register(invitationRoutes(deps))
        await signedIn.register(twitchRoutes(deps))
        await signedIn.register(newsRoutes(deps))
        await signedIn.register(discordRoutes(deps))
        await signedIn.register(profileRoutes(deps))
      })
    },
    { prefix: '/api' },
  )

  return app
}
