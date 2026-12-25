import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Refusal } from '../../domain/errors'
import { createRun, QUEUES, refreshRun } from '../../domain/nuzlol/runs'
import { RUN_INCLUDE, toRunCard, toRunPage } from '../../domain/nuzlol/views'
import type { Deps } from './server'

const LATEST = 6

export const runRoutes =
  ({ prisma, riot, champions }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get('/runs', async (request) => {
      const runs = await prisma.run.findMany({
        where: { userId: request.user.id },
        include: RUN_INCLUDE,
        orderBy: { startedAt: 'desc' },
      })
      return runs.map(toRunCard)
    })

    /** Derniers runs des amis : aucune liste publique avant l'accord de Riot. */
    app.get('/runs/friends', async (request) => {
      const userId = request.user.id
      const runs = await prisma.run.findMany({
        where: {
          userId: { not: userId },
          group: { members: { some: { userId } } },
        },
        include: RUN_INCLUDE,
        orderBy: [{ readAt: { sort: 'desc', nulls: 'last' } }],
        take: LATEST,
      })
      return runs.map(toRunCard)
    })

    app.post(
      '/runs',
      {
        schema: {
          body: z.object({
            name: z.string().trim().min(1).max(32),
            accountIds: z.array(z.uuid()).min(1).max(10),
            queues: z.array(z.literal(QUEUES)).min(1),
            captureOn: z.enum(['kills', 'assists']),
            isPublic: z.boolean(),
            groupId: z.uuid().optional(),
          }),
        },
      },
      async (request, reply) => {
        const run = await createRun(
          prisma,
          champions,
          request.user.id,
          request.body,
        )
        return reply.code(201).send({ id: run.id, starters: run.starters })
      },
    )

    app.post(
      '/runs/:id/refresh',
      { schema: { params: z.object({ id: z.uuid() }) } },
      async (request) => {
        const { id } = request.params
        const run = await prisma.run.findFirst({
          where: { id, userId: request.user.id },
        })
        if (!run) {
          throw new Refusal(404, 'introuvable')
        }
        if (!riot) {
          throw new Refusal(503, 'riot')
        }
        await refreshRun(prisma, riot, run, (error) => request.log.warn(error))
        const fresh = await prisma.run.findUniqueOrThrow({
          where: { id },
          include: RUN_INCLUDE,
        })
        return toRunPage(prisma, fresh, request.user.id)
      },
    )

    return Promise.resolve()
  }
