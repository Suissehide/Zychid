import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Refusal } from '../../domain/errors'
import {
  createGroup,
  joinGroup,
  leaveGroup,
  newInvite,
} from '../../domain/groups/groups'
import type { Deps } from './server'

const body = z.object({
  name: z.string().trim().min(1).max(32),
  isPrivate: z.boolean(),
})

export const groupRoutes =
  ({ prisma }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    const params = z.object({ id: z.uuid() })

    /** Seul l'organisateur gère le groupe. */
    const update = async (
      id: string,
      ownerId: string,
      data: Partial<z.infer<typeof body> & ReturnType<typeof newInvite>>,
    ) => {
      const { count } = await prisma.group.updateMany({
        where: { id, ownerId },
        data,
      })
      if (count === 0) {
        throw new Refusal(403, 'groupe')
      }
    }

    app.get('/groups', (request) =>
      prisma.group.findMany({
        where: { members: { some: { userId: request.user.id } } },
        select: {
          id: true,
          name: true,
          _count: { select: { members: true, runs: true } },
        },
        orderBy: { name: 'asc' },
      }),
    )

    app.post('/groups', { schema: { body } }, async (request, reply) => {
      const { id } = await createGroup(prisma, request.user.id, request.body)
      return reply.code(201).send({ id })
    })

    app.patch(
      '/groups/:id',
      { schema: { params, body: body.partial() } },
      async (request, reply) => {
        await update(request.params.id, request.user.id, request.body)
        return reply.code(204).send()
      },
    )

    /** Les runs restent à leurs joueurs, sortis du groupe. */
    app.delete(
      '/groups/:id',
      { schema: { params } },
      async (request, reply) => {
        const { count } = await prisma.group.deleteMany({
          where: { id: request.params.id, ownerId: request.user.id },
        })
        if (count === 0) {
          throw new Refusal(403, 'groupe')
        }
        return reply.code(204).send()
      },
    )

    app.post(
      '/groups/:id/invite',
      { schema: { params } },
      async (request, reply) => {
        await update(request.params.id, request.user.id, newInvite())
        return reply.code(204).send()
      },
    )

    app.delete(
      '/groups/:id/members/:userId',
      { schema: { params: params.extend({ userId: z.uuid() }) } },
      async (request, reply) => {
        const { id, userId } = request.params
        if (userId !== request.user.id) {
          // Le retrait change aussi le lien, sinon l'exclu revient avec.
          await update(id, request.user.id, newInvite())
        }
        await leaveGroup(prisma, id, userId)
        return reply.code(204).send()
      },
    )

    app.post(
      '/invites/:code/join',
      {
        schema: {
          params: z.object({ code: z.string().max(64) }),
          body: z.object({ runId: z.uuid().optional() }),
        },
      },
      (request) =>
        joinGroup(
          prisma,
          request.user.id,
          request.params.code,
          request.body.runId,
        ),
    )

    return Promise.resolve()
  }
