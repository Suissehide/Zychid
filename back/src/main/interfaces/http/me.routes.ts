import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Locale, Provider } from '../../../generated/client'
import { handOver } from '../../domain/elorace/challenges'
import { Refusal } from '../../domain/errors'
import { leaveGroup } from '../../domain/groups/groups'
import { addPassword, changePassword } from '../../domain/passwords'
import { dropCookie, readCookie, SESSION } from './cookies'
import { costly, credentials, password } from './password.routes'
import type { Deps } from './server'
import type { SessionUser } from './session'

const meSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  locale: z.enum(Locale),
  providers: z.array(z.enum(Provider)),
  /** Adresse de la connexion par e-mail. */
  email: z.string().nullable(),
})

const toMe = ({ identities, ...user }: SessionUser) => ({
  ...user,
  providers: identities.map((identity) => identity.provider),
  email:
    identities.find(({ provider }) => provider === 'email')?.subject ?? null,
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
          params: z.object({ provider: z.enum(Provider) }),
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

    app.post(
      '/me/password',
      { schema: { body: credentials }, config: costly },
      async (request, reply) => {
        await addPassword(prisma, request.user.id, request.body)
        return reply.code(204).send()
      },
    )

    /** Les autres appareils sont déconnectés. */
    app.patch(
      '/me/password',
      {
        schema: { body: z.object({ current: z.string().max(200), password }) },
        config: costly,
      },
      async (request, reply) => {
        const token = readCookie(request, request.siteOrigin, SESSION)
        await changePassword(prisma, request.user.id, request.body, token)
        return reply.code(204).send()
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
