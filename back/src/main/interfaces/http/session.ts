import type { FastifyInstance, FastifyRequest } from 'fastify'

import { findSessionUser } from '../../domain/sessions'
import type { PrismaClient } from '../../infra/orm/prisma'
import { readCookie, SESSION } from './cookies'

export type SessionUser = NonNullable<
  Awaited<ReturnType<typeof findSessionUser>>
>

declare module 'fastify' {
  interface FastifyRequest {
    user: SessionUser
  }
}

export const currentUser = (prisma: PrismaClient, request: FastifyRequest) =>
  findSessionUser(prisma, readCookie(request, request.siteOrigin, SESSION))

/** Toute route enregistrée sur cette instance exige une session. */
export function requireSession(app: FastifyInstance, prisma: PrismaClient) {
  app.addHook('onRequest', async (request, reply) => {
    const user = await currentUser(prisma, request)
    if (!user) {
      return reply.code(401).send({ error: 'non-connecte' })
    }
    request.user = user
  })
}
