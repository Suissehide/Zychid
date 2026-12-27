import { randomBytes } from 'node:crypto'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { linkChannel } from '../../domain/elorace/live'
import { Refusal } from '../../domain/errors'
import { dropCookie, readCookie, writeCookie } from './cookies'
import type { Deps } from './server'

const STATE = 'zychid-twitch'
const STATE_SECONDS = 600
const redirectUri = (origin: string) => `${origin}/api/twitch/callback`
const back = (twitch: string, chaine?: string) =>
  `/compte?${new URLSearchParams({ twitch, ...(chaine && { chaine }) })}`

/** Relier sa chaîne : Twitch ne sert jamais à se connecter au site. */
export const twitchRoutes =
  ({ prisma, live }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get('/twitch', async (request) => ({
      canLink: Boolean(live?.link),
      channel: await prisma.twitchChannel.findUnique({
        where: { userId: request.user.id },
        select: { login: true, isShown: true },
      }),
    }))

    app.patch(
      '/twitch',
      { schema: { body: z.object({ isShown: z.boolean() }) } },
      async (request, reply) => {
        const { isShown } = request.body
        const userId = request.user.id
        const { count } = await prisma.twitchChannel.updateMany({
          where: { userId },
          data: { isShown },
        })
        if (count === 0) {
          throw new Refusal(404, 'introuvable')
        }
        live?.forget(userId)
        if (isShown) {
          live?.read().catch((error) => request.log.warn(error))
        }
        return reply.code(204).send()
      },
    )

    app.delete('/twitch', async (request, reply) => {
      const userId = request.user.id
      await prisma.twitchChannel.deleteMany({ where: { userId } })
      live?.forget(userId)
      return reply.code(204).send()
    })

    app.get('/twitch/start', (request, reply) => {
      if (!live?.link) {
        return reply.code(404).send({ error: 'introuvable' })
      }
      const origin = request.siteOrigin
      const state = randomBytes(24).toString('base64url')
      writeCookie(reply, origin, STATE, state, STATE_SECONDS)
      return reply.redirect(
        live.link.authorizeUrl({ redirectUri: redirectUri(origin), state }),
      )
    })

    app.get(
      '/twitch/callback',
      {
        schema: {
          querystring: z.object({
            code: z.string().optional(),
            state: z.string().optional(),
          }),
        },
      },
      async (request, reply) => {
        const { code, state } = request.query
        const origin = request.siteOrigin
        const expected = readCookie(request, origin, STATE)
        dropCookie(reply, origin, STATE)
        // Sans code, le joueur a refusé ; sans le bon état, rien ne vient de lui.
        if (!(live?.link && code && state && state === expected)) {
          return reply.redirect(back('annulee'))
        }
        const channel = await live.link
          .fetchChannel({ redirectUri: redirectUri(origin), code })
          .catch((error: unknown) => {
            request.log.warn(error)
            return null
          })
        if (!channel) {
          return reply.redirect(back('panne'))
        }
        if (!(await linkChannel(prisma, request.user.id, channel))) {
          return reply.redirect(back('prise', channel.login))
        }
        live.read().catch((error) => request.log.warn(error))
        return reply.redirect(back('reliee'))
      },
    )

    return Promise.resolve()
  }
