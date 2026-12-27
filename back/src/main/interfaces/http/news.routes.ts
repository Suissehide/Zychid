import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { readNews } from '../../domain/elorace/news'
import type { Deps } from './server'

/** Ce qui a bougé sur Elorace, et ce que le joueur veut en savoir. */
export const newsRoutes =
  ({ prisma }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get('/news', (request) => readNews(prisma, request.user.id))

    app.get('/notification-settings', ({ user }) => ({
      showNews: user.showNews,
      discordMentions: user.discordMentions,
      /** Sans compte Discord relié, on ne peut pas le citer. */
      hasDiscord: user.identities.some(
        ({ provider }) => provider === 'discord',
      ),
    }))

    app.patch(
      '/notification-settings',
      {
        schema: {
          body: z
            .object({ showNews: z.boolean(), discordMentions: z.boolean() })
            .partial(),
        },
      },
      async (request, reply) => {
        await prisma.user.update({
          where: { id: request.user.id },
          data: request.body,
        })
        return reply.code(204).send()
      },
    )
    return Promise.resolve()
  }
