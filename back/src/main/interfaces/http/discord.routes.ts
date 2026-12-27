import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import {
  changeChannel,
  EVENTS,
  linkChannel,
  readChannel,
  type Target,
  testChannel,
  unlinkChannel,
} from '../../domain/discord/channels'
import { isTimeZone } from '../../domain/discord/clock'
import { findOwned } from '../../domain/elorace/challenges'
import { Refusal } from '../../domain/errors'
import type { Deps } from './server'

const schema = { params: z.object({ id: z.uuid() }) }
/** Chaque appel interroge Discord. */
const config = { rateLimit: { max: 10, timeWindow: '1 minute' } }
const newChannel = z.object({
  link: z.string().trim().max(300),
  name: z
    .string()
    .trim()
    .transform((name) => name.replace(/^#\s*/, ''))
    .pipe(z.string().min(1).max(100)),
  timeZone: z.string().max(64).refine(isTimeZone),
})

interface Owned {
  target: Target
  /** De quoi parle le salon. */
  subject: string
  isOver: boolean
}

/** Les messages Discord d'un défi ou d'un run : réservés à son propriétaire. */
export const discordRoutes =
  ({ prisma, discord }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    const serve = (
      base: '/challenges/:id/discord' | '/runs/:id/discord',
      events: readonly [string, ...string[]],
      find: (id: string, userId: string) => Promise<Owned>,
    ) => {
      app.get(base, { schema }, async ({ params, user }) => {
        const { target } = await find(params.id, user.id)
        return { channel: await readChannel(prisma, target) }
      })

      app.put(
        base,
        { config, schema: { ...schema, body: newChannel } },
        async ({ params, user, siteOrigin, body }, reply) => {
          const { target, isOver } = await find(params.id, user.id)
          if (isOver) {
            throw new Refusal(409, 'defi-fini')
          }
          const by = { id: user.id, siteOrigin }
          await linkChannel(prisma, discord, target, by, body)
          return reply.code(204).send()
        },
      )

      app.patch(
        base,
        {
          schema: {
            ...schema,
            body: z
              .object({
                events: z
                  .array(z.enum(events))
                  .max(events.length)
                  .transform((list) => [...new Set(list)]),
                isQuiet: z.boolean(),
                mentions: z.boolean(),
              })
              .partial(),
          },
        },
        async ({ params, user, body }, reply) => {
          const { target } = await find(params.id, user.id)
          await changeChannel(prisma, target, body as object)
          return reply.code(204).send()
        },
      )

      app.delete(base, { schema }, async ({ params, user }, reply) => {
        const { target } = await find(params.id, user.id)
        await unlinkChannel(prisma, target)
        return reply.code(204).send()
      })

      app.post(
        `${base}/test`,
        { config, schema },
        async ({ params, user }, reply) => {
          const { target, subject } = await find(params.id, user.id)
          await testChannel(prisma, discord, target, subject)
          return reply.code(204).send()
        },
      )
    }

    serve('/challenges/:id/discord', EVENTS.challenge, async (id, userId) => {
      const { name, endsAt } = await findOwned(prisma, id, userId)
      return {
        target: { challengeId: id },
        subject: name,
        isOver: endsAt <= new Date(),
      }
    })
    serve('/runs/:id/discord', EVENTS.run, async (id, userId) => {
      const run = await prisma.run.findFirst({ where: { id, userId } })
      if (!run) {
        throw new Refusal(404, 'introuvable')
      }
      return {
        target: { runId: id },
        subject: run.name,
        isOver: run.endedAt !== null,
      }
    })
    return Promise.resolve()
  }
