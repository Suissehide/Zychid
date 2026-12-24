import cookie from '@fastify/cookie'
import rateLimit from '@fastify/rate-limit'
import Fastify, { type FastifyServerOptions } from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'

import type { Config } from '../../application/config'
import type { OAuthClients } from '../../infra/oauth/providers'
import type { PrismaClient } from '../../infra/orm/prisma'
import { authRoutes } from './auth.routes'
import { meRoutes } from './me.routes'

export interface Deps {
  config: Config
  prisma: PrismaClient
  oauth: OAuthClients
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

  await app.register(cookie)
  await app.register(rateLimit, { max: 100, timeWindow: '1 minute' })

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
      await api.register(meRoutes(deps))
    },
    { prefix: '/api' },
  )

  return app
}
