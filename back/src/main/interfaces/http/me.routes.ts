import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Locale } from '../../../generated/client'
import { handOver } from '../../domain/elorace/challenges'
import { Refusal } from '../../domain/errors'
import { leaveGroup } from '../../domain/groups/groups'
import { PROVIDERS } from '../../infra/oauth/providers'
import { dropCookie, SESSION } from './cookies'
import type { Deps } from './server'
import type { SessionUser } from './session'

const meSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  locale: z.enum(Locale),
  providers: z.array(z.enum(PROVIDERS)),
})

const toMe = ({ identities, ...user }: SessionUser) => ({
  ...user,
  providers: identities.map((identity) => identity.provider),
})

export const meRoutes =
  ({ prisma }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get('/me', { schema: { response: { 200: meSchema } } }, (request) =>
      toMe(request.user),
    )

    app.patch(
      '/me',
      {
        schema: {
          body: z
            .object({
              displayName: z.string().trim().min(1).max(16),
              locale: z.enum(Locale),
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

    app.delete(
      '/me/providers/:provider',
      {
        schema: {
          params: z.object({ provider: z.enum(PROVIDERS) }),
          response: { 200: meSchema },
        },
      },
      async (request) => {
        const { id } = request.user
        const { provider } = request.params
        // En une requête : deux retraits simultanés ne vident pas le compte.
        const removed = await prisma.$executeRaw`
          DELETE FROM "Identity" WHERE "userId" = ${id} AND provider = ${provider}::"Provider"
          AND (SELECT count(*) FROM "Identity" WHERE "userId" = ${id}) > 1`
        if (removed === 0) {
          throw new Refusal(409, 'seule-connexion')
        }
        return toMe(
          await prisma.user.findUniqueOrThrow({
            where: { id },
            include: { identities: true },
          }),
        )
      },
    )

    app.delete('/me', async (request, reply) => {
      const { id } = request.user
      const groups = await prisma.groupMember.findMany({
        where: { userId: id },
      })
      for (const { groupId } of groups) {
        await leaveGroup(prisma, groupId, id)
      }
      await handOver(prisma, id)
      await prisma.user.delete({ where: { id } })
      dropCookie(reply, request.siteOrigin, SESSION)
      return reply.code(204).send()
    })

    return Promise.resolve()
  }
