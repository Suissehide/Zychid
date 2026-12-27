import type { FastifyReply, FastifyRequest } from 'fastify'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Locale } from '../../../generated/client'
import { Refusal } from '../../domain/errors'
import {
  resetPassword,
  sendReset,
  signInWithPassword,
  signUp,
} from '../../domain/passwords'
import { openSession } from '../../domain/sessions'
import { SESSION, SESSION_SECONDS, writeCookie } from './cookies'
import type { Deps } from './server'

/** Contre les essais à la chaîne : limité par adresse. */
export const costly = { rateLimit: { max: 10, timeWindow: '1 minute' } }

const email = z.string().trim().toLowerCase().max(254).pipe(z.email())
export const password = z.string().min(10).max(200)
export const credentials = z.object({ email, password })

export const passwordRoutes =
  ({ prisma, config, sendMail }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    const enter = async (
      request: FastifyRequest,
      reply: FastifyReply,
      userId: string,
    ) => {
      const token = await openSession(prisma, userId)
      writeCookie(reply, request.siteOrigin, SESSION, token, SESSION_SECONDS)
      return reply.code(204).send()
    }

    app.post(
      '/auth/password/sign-up',
      {
        schema: {
          body: credentials.extend({
            displayName: z.string().trim().min(1).max(16),
            locale: z.enum(Locale),
            invite: z.string().trim().max(64).optional(),
          }),
        },
        config: costly,
      },
      async (request, reply) => {
        const { openSignup } = config
        const userId = await signUp(prisma, { ...request.body, openSignup })
        return enter(request, reply, userId)
      },
    )

    app.post(
      '/auth/password/sign-in',
      {
        schema: {
          body: z.object({ email, password: z.string().max(200) }),
        },
        config: costly,
      },
      async (request, reply) =>
        enter(request, reply, await signInWithPassword(prisma, request.body)),
    )

    app.post(
      '/auth/password/forgot',
      { schema: { body: z.object({ email }) }, config: costly },
      (request, reply) => {
        if (!sendMail) {
          throw new Refusal(404, 'introuvable')
        }
        // Sans attendre : ni la réponse ni sa durée ne disent si l'adresse est inscrite.
        sendReset(prisma, sendMail, {
          email: request.body.email,
          origin: request.siteOrigin,
        }).catch((error) => request.log.error(error, 'e-mail non envoyé'))
        return reply.code(204).send()
      },
    )

    app.post(
      '/auth/password/reset',
      {
        schema: { body: z.object({ token: z.string().max(100), password }) },
        config: costly,
      },
      async (request, reply) =>
        enter(request, reply, await resetPassword(prisma, request.body)),
    )

    return Promise.resolve()
  }
