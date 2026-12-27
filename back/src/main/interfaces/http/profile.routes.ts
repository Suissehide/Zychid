import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import {
  findShown,
  toLolMatches,
  toLolProfile,
  toPlayerPage,
  toTftProfile,
} from '../../domain/elorace/profile-views'
import { Refusal } from '../../domain/errors'
import type { Deps } from './server'
import { currentUser } from './session'

const params = z.object({ id: z.uuid() })
const MAX_MATCHES = 10
const ids = z
  .string()
  .max(400)
  .transform((list) => list.split(','))
  .refine((list) => list.length <= MAX_MATCHES)

/** Lisible sans compte, par lien. */
export const publicProfileRoutes =
  ({ prisma, profiles, items }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get('/players/:id', { schema: { params } }, async (request) => {
      const viewer = await currentUser(prisma, request)
      return toPlayerPage(prisma, request.params.id, viewer?.id)
    })

    app.get('/profiles/:id/lol', { schema: { params } }, async (request) => {
      const viewer = await currentUser(prisma, request)
      const account = await findShown(prisma, request.params.id, viewer?.id)
      return toLolProfile(prisma, profiles, account)
    })

    app.get('/profiles/:id/tft', { schema: { params } }, async (request) => {
      const viewer = await currentUser(prisma, request)
      const account = await findShown(prisma, request.params.id, viewer?.id)
      return toTftProfile(prisma, profiles, account)
    })

    app.get(
      '/profiles/:id/lol/matches',
      { schema: { params, querystring: z.object({ ids }) } },
      async (request) => {
        const viewer = await currentUser(prisma, request)
        const { id } = await findShown(prisma, request.params.id, viewer?.id)
        return toLolMatches(prisma, id, request.query.ids)
      },
    )

    app.get('/items', async (_, reply) => {
      const list = await items().catch(() => {
        throw new Refusal(503, 'riot')
      })
      reply.header('cache-control', 'public, max-age=3600')
      return list
    })

    return Promise.resolve()
  }

export const profileRoutes =
  ({ prisma, profiles }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.post(
      '/profiles/:id/:game/refresh',
      { schema: { params: params.extend({ game: z.enum(['lol', 'tft']) }) } },
      async (request, reply) => {
        const { id, game } = request.params
        const account = await findShown(prisma, id, request.user.id)
        await profiles.refresh(game, account)
        return reply.code(202).send({})
      },
    )

    /** Montre ou cache un de mes comptes sur mon profil. */
    app.patch(
      '/profiles/:id',
      { schema: { params, body: z.object({ isHidden: z.boolean() }) } },
      async (request, reply) => {
        const { count } = await prisma.riotAccount.updateMany({
          where: { id: request.params.id, userId: request.user.id },
          data: request.body,
        })
        if (count === 0) {
          throw new Refusal(404, 'introuvable')
        }
        return reply.code(204).send()
      },
    )

    return Promise.resolve()
  }
