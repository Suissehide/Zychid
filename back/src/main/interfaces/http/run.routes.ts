import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Refusal } from '../../domain/errors'
import { settingsOf } from '../../domain/nuzlol/engine'
import {
  CHOICES,
  cancelRun,
  createRun,
  QUEUES,
  refreshRun,
  spin,
  stateOf,
  swap,
} from '../../domain/nuzlol/runs'
import { findSoulHost } from '../../domain/nuzlol/soul'
import { RUN_INCLUDE, toRunCard, toRunPage } from '../../domain/nuzlol/views'
import type { Deps } from './server'

const LATEST = 6

export const runRoutes =
  ({ prisma, riot, champions }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    const params = z.object({ id: z.uuid() })
    const findMine = async (id: string, userId: string) => {
      const run = await prisma.run.findFirst({ where: { id, userId } })
      if (!run) {
        throw new Refusal(404, 'introuvable')
      }
      return run
    }
    const pageOf = async (id: string, userId: string) => {
      const run = await prisma.run.findUniqueOrThrow({
        where: { id },
        include: RUN_INCLUDE,
      })
      return toRunPage(prisma, run, userId)
    }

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
            settings: CHOICES.prefault({}),
            isSoul: z.boolean().optional(),
            soulCode: z.string().max(64).optional(),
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

    app.delete('/runs/:id', { schema: { params } }, async (request, reply) => {
      const { id } = await findMine(request.params.id, request.user.id)
      await cancelRun(prisma, id)
      return reply.code(204).send()
    })

    /** Ce que propose un lien Soul Link, avant de le rejoindre. */
    app.get(
      '/soul/:code',
      { schema: { params: z.object({ code: z.string().max(64) }) } },
      async (request) => {
        const host = await findSoulHost(
          prisma,
          request.params.code,
          request.user.id,
        )
        const { displayName } = await prisma.user.findUniqueOrThrow({
          where: { id: host.userId },
        })
        return {
          player: displayName,
          name: host.name,
          settings: settingsOf(stateOf(host)),
        }
      },
    )

    app.post('/runs/:id/refresh', { schema: { params } }, async (request) => {
      const run = await findMine(request.params.id, request.user.id)
      if (!riot) {
        throw new Refusal(503, 'riot')
      }
      await refreshRun(prisma, riot, run.id, (error) => request.log.warn(error))
      return pageOf(run.id, request.user.id)
    })

    const championId = z.int().positive()
    app.post(
      '/runs/:id/swap',
      {
        schema: {
          params,
          body: z.object({ a: championId, b: championId.nullable() }),
        },
      },
      async (request) => {
        const { id } = await findMine(request.params.id, request.user.id)
        await swap(prisma, id, request.body.a, request.body.b)
        return pageOf(id, request.user.id)
      },
    )

    app.post(
      '/runs/:id/roulette',
      {
        schema: { params, body: z.object({ matchId: z.string().max(32) }) },
      },
      async (request) => {
        const { id } = await findMine(request.params.id, request.user.id)
        await spin(prisma, id, request.body.matchId)
        return pageOf(id, request.user.id)
      },
    )

    return Promise.resolve()
  }
