import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import {
  createChallenge,
  editChallenge,
  findOwned,
  joinChallenge,
  removePlayer,
  renewInvite,
} from '../../domain/elorace/challenges'
import { readTftAccounts } from '../../domain/elorace/sources'
import { refreshChallenge } from '../../domain/elorace/sync'
import {
  canSee,
  challengeInclude,
  toChallengeCard,
  toChallengePage,
} from '../../domain/elorace/views'
import { Refusal } from '../../domain/errors'
import type { PrismaClient } from '../../infra/orm/prisma'
import type { Deps } from './server'
import { currentUser } from './session'

const params = z.object({ id: z.uuid() })
const code = z.object({ code: z.string().max(64) })
const accountIds = z.array(z.uuid()).min(1).max(10)
const date = z.iso.datetime({ offset: true }).transform((day) => new Date(day))
const body = z.object({
  name: z.string().trim().min(1).max(32),
  game: z.enum(['lol', 'tft']).default('lol'),
  startsAt: date,
  endsAt: date,
  maxGames: z.int().min(1).max(1000),
  rankBy: z.enum(['final', 'progress']),
  isPublic: z.boolean(),
})

/** Sans valeur par défaut : un champ absent ne change rien. */
const changes = body.extend({ game: z.enum(['lol', 'tft']) }).partial()

/** Un défi que ce visiteur a le droit de voir. */
const findVisible = async (
  prisma: PrismaClient,
  id: string,
  viewerId: string | undefined,
) => {
  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: challengeInclude(viewerId),
  })
  if (!challenge) {
    throw new Refusal(404, 'introuvable')
  }
  if (!canSee(challenge, viewerId)) {
    throw new Refusal(403, 'prive')
  }
  return challenge
}

/** Lisible sans compte, par lien. */
export const publicChallengeRoutes =
  ({ prisma }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get('/challenges/:id', { schema: { params } }, async (request) => {
      const viewer = await currentUser(prisma, request)
      const { id } = request.params
      const challenge = await findVisible(prisma, id, viewer?.id)
      return toChallengePage(prisma, challenge, viewer?.id)
    })

    app.get(
      '/challenge-invites/:code',
      { schema: { params: code } },
      async (request) => {
        const viewer = await currentUser(prisma, request)
        const challenge = await prisma.challenge.findUnique({
          where: { inviteCode: request.params.code },
          include: challengeInclude(viewer?.id),
        })
        if (!challenge) {
          throw new Refusal(404, 'introuvable')
        }
        const now = new Date()
        const isExpired =
          challenge.inviteExpiresAt < now || challenge.endsAt <= now
        const isIn = challenge.participants.some(
          ({ userId }) => userId === viewer?.id,
        )
        return {
          name: challenge.name,
          game: challenge.game,
          owner: challenge.owner,
          startsAt: challenge.startsAt.toISOString(),
          endsAt: challenge.endsAt.toISOString(),
          maxGames: challenge.maxGames,
          rankBy: challenge.rankBy,
          isExpired,
          challengeId: isIn ? challenge.id : null,
          players: isExpired
            ? []
            : challenge.participants.map(({ user }) => user),
        }
      },
    )
    return Promise.resolve()
  }

export const challengeRoutes =
  ({ prisma, riotElorace: clients }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get('/challenges', async (request) => {
      const userId = request.user.id
      const challenges = await prisma.challenge.findMany({
        where: {
          OR: [
            { ownerId: userId },
            { participants: { some: { userId } } },
            { isPublic: true, favourites: { some: { userId } } },
          ],
        },
        include: challengeInclude(userId),
        orderBy: { startsAt: 'desc' },
      })
      // ponytail: recalcule chaque classement, à garder en base si les listes ralentissent.
      return Promise.all(
        challenges.map((one) => toChallengeCard(prisma, one, userId)),
      )
    })

    /** Chaque appel interroge Riot : limité par adresse. */
    app.get(
      '/tft/accounts',
      { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
      (request) => readTftAccounts(prisma, clients, request.user.id),
    )

    app.post(
      '/challenges',
      { schema: { body: body.extend({ accountIds }) } },
      async (request, reply) => {
        const { id } = request.user
        return reply
          .code(201)
          .send(await createChallenge(prisma, clients, id, request.body))
      },
    )

    app.patch(
      '/challenges/:id',
      { schema: { params, body: changes } },
      async (request, reply) => {
        const { id } = request.params
        await editChallenge(prisma, clients, id, request.user.id, request.body)
        return reply.code(204).send()
      },
    )

    app.delete(
      '/challenges/:id',
      { schema: { params } },
      async (request, reply) => {
        const { id } = await findOwned(
          prisma,
          request.params.id,
          request.user.id,
        )
        await prisma.challenge.delete({ where: { id } })
        return reply.code(204).send()
      },
    )

    app.post(
      '/challenges/:id/invite',
      { schema: { params } },
      async (request, reply) => {
        await renewInvite(prisma, request.params.id, request.user.id)
        return reply.code(204).send()
      },
    )

    app.delete(
      '/challenges/:id/participants/:userId',
      { schema: { params: params.extend({ userId: z.uuid() }) } },
      async (request, reply) => {
        const { id, userId } = request.params
        await removePlayer(prisma, id, request.user.id, userId)
        return reply.code(204).send()
      },
    )

    app.post(
      '/challenges/:id/refresh',
      { schema: { params } },
      async (request) => {
        const userId = request.user.id
        const { id } = request.params
        const challenge = await findVisible(prisma, id, userId)
        // Chaque lecture interroge Riot : réservée aux inscrits.
        if (!challenge.participants.some((one) => one.userId === userId)) {
          throw new Refusal(403, 'defi')
        }
        if (!clients) {
          throw new Refusal(503, 'riot')
        }
        await refreshChallenge(prisma, clients, challenge, (error) =>
          request.log.warn(error),
        )
        return toChallengePage(
          prisma,
          await findVisible(prisma, id, userId),
          userId,
        )
      },
    )

    app.put(
      '/challenges/:id/favourite',
      { schema: { params } },
      async (request, reply) => {
        const userId = request.user.id
        const { id } = await findVisible(prisma, request.params.id, userId)
        await prisma.favourite.createMany({
          data: { userId, challengeId: id },
          skipDuplicates: true,
        })
        return reply.code(204).send()
      },
    )

    app.delete(
      '/challenges/:id/favourite',
      { schema: { params } },
      async (request, reply) => {
        await prisma.favourite.deleteMany({
          where: { userId: request.user.id, challengeId: request.params.id },
        })
        return reply.code(204).send()
      },
    )

    app.post(
      '/challenge-invites/:code/join',
      { schema: { params: code, body: z.object({ accountIds }) } },
      (request) =>
        joinChallenge(
          prisma,
          clients,
          request.user.id,
          request.params.code,
          request.body.accountIds,
        ),
    )
    return Promise.resolve()
  }
