import { REGION_IDS } from '@zychid/riot/regions'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Refusal } from '../../domain/errors'
import {
  claimAccount,
  readClaim,
  refreshRanks,
  removeAccount,
  verifyClaim,
} from '../../domain/riot/accounts'
import { nextReadAt } from '../../domain/riot/cooldown'
import type { Deps } from './server'

/** Chaque appel interroge Riot : limité par adresse, bien sous le quota de la clé. */
const costly = { rateLimit: { max: 10, timeWindow: '1 minute' } }

const accountSelect = {
  id: true,
  gameName: true,
  tagLine: true,
  region: true,
  tier: true,
  division: true,
  leaguePoints: true,
} as const

export const riotRoutes =
  ({ prisma, riot }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    const client = () => {
      if (!riot) {
        throw new Refusal(503, 'riot')
      }
      return riot
    }

    app.get('/riot/accounts', async (request) => {
      const accounts = await prisma.riotAccount.findMany({
        where: { userId: request.user.id },
        select: {
          ...accountSelect,
          triedAt: true,
          runs: {
            where: { run: { endedAt: null } },
            select: { run: { select: { id: true, name: true } } },
          },
          challenges: {
            where: { participant: { challenge: { closedAt: null } } },
            select: {
              participant: {
                select: { challenge: { select: { id: true, name: true } } },
              },
            },
          },
        },
        orderBy: { gameName: 'asc' },
      })
      return accounts.map(({ runs, challenges, triedAt, ...account }) => ({
        ...account,
        nextReadAt: nextReadAt(triedAt),
        activeRuns: runs.map(({ run }) => run),
        activeChallenges: challenges.map(
          ({ participant }) => participant.challenge,
        ),
      }))
    })

    app.post(
      '/riot/claim',
      {
        config: costly,
        schema: {
          body: z.object({
            gameName: z.string().trim().min(3).max(16),
            tagLine: z.string().trim().min(3).max(5),
            region: z.enum(REGION_IDS),
          }),
        },
      },
      (request) =>
        claimAccount(prisma, client(), request.user.id, request.body),
    )

    app.get('/riot/claim', async (request) => ({
      claim: await readClaim(prisma, request.user.id),
    }))

    app.post('/riot/claim/verify', { config: costly }, async (request) => {
      const { id, gameName, tagLine, region, tier, division, leaguePoints } =
        await verifyClaim(prisma, client(), request.user.id)
      return { id, gameName, tagLine, region, tier, division, leaguePoints }
    })

    app.post(
      '/riot/accounts/refresh',
      { config: costly },
      async (request, reply) => {
        await refreshRanks(prisma, client(), request.user.id)
        return reply.code(204).send()
      },
    )

    app.delete(
      '/riot/accounts/:id',
      { schema: { params: z.object({ id: z.uuid() }) } },
      async (request, reply) => {
        await removeAccount(prisma, request.user.id, request.params.id)
        return reply.code(204).send()
      },
    )

    return Promise.resolve()
  }
