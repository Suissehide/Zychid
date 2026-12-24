import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { findSessionUser } from '../../domain/sessions'
import { PROVIDERS } from '../../infra/oauth/providers'
import { dropCookie, readCookie, SESSION } from './cookies'
import type { Deps } from './server'

type SessionUser = NonNullable<Awaited<ReturnType<typeof findSessionUser>>>

declare module 'fastify' {
  interface FastifyRequest {
    user: SessionUser
  }
}

const meSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  locale: z.enum(['fr', 'en']),
  providers: z.array(z.enum(PROVIDERS)),
})

const toMe = ({ identities, ...user }: SessionUser) => ({
  ...user,
  providers: identities.map((identity) => identity.provider),
})

/** Toute route de ce module exige une session. */
export const meRoutes =
  ({ prisma }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.addHook('onRequest', async (request, reply) => {
      const user = await findSessionUser(
        prisma,
        readCookie(request, request.siteOrigin, SESSION),
      )
      if (!user) {
        return reply.code(401).send({ error: 'non-connecte' })
      }
      request.user = user
    })

    app.get('/me', { schema: { response: { 200: meSchema } } }, (request) =>
      toMe(request.user),
    )

    app.patch(
      '/me',
      {
        schema: {
          body: z
            .object({
              displayName: z.string().trim().min(1).max(40),
              locale: z.enum(['fr', 'en']),
            })
            .partial(),
          response: { 200: meSchema },
        },
      },
      async (request) =>
        toMe(
          await prisma.user.update({
            where: { id: request.user.id },
            data: request.body,
            include: { identities: true },
          }),
        ),
    )

    app.delete('/me', async (request, reply) => {
      await prisma.user.delete({ where: { id: request.user.id } })
      dropCookie(reply, request.siteOrigin, SESSION)
      return reply.code(204).send()
    })

    return Promise.resolve()
  }
