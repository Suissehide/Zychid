import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { InvitesFrom } from '../../../generated/client'
import { joinChallenge } from '../../domain/elorace/challenges'
import {
  answerInvitation,
  blockSender,
  cancelInvitation,
  findPlayers,
  listReceived,
  listSent,
  sendInvitation,
} from '../../domain/elorace/invitations'
import { settleTeams } from '../../domain/elorace/teams'
import { challengeInclude, player, toInvite } from '../../domain/elorace/views'
import { Refusal } from '../../domain/errors'
import { joinBody } from './challenge.routes'
import type { Deps } from './server'

const params = z.object({ id: z.uuid() })
const target = params.extend({ userId: z.uuid() })

/** Inviter par pseudo, répondre, et choisir qui peut inviter. */
export const invitationRoutes =
  ({ prisma, riotElorace: clients }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    app.get(
      '/challenges/:id/players',
      {
        schema: {
          params,
          querystring: z.object({
            pseudo: z.string().trim().max(16).default(''),
          }),
        },
      },
      (request) =>
        findPlayers(
          prisma,
          request.params.id,
          request.user.id,
          request.query.pseudo,
        ),
    )

    app.get('/challenges/:id/invitations', { schema: { params } }, (request) =>
      listSent(prisma, request.params.id, request.user.id),
    )

    app.put(
      '/challenges/:id/invitations/:userId',
      {
        config: { rateLimit: { max: 60, timeWindow: '1 minute' } },
        schema: { params: target },
      },
      async (request, reply) => {
        const { id, userId } = request.params
        await sendInvitation(prisma, id, request.user.id, userId)
        return reply.code(204).send()
      },
    )

    app.delete(
      '/challenges/:id/invitations/:userId',
      { schema: { params: target } },
      async (request, reply) => {
        const { id, userId } = request.params
        await cancelInvitation(prisma, id, request.user.id, userId)
        return reply.code(204).send()
      },
    )

    app.get('/invitations', (request) => listReceived(prisma, request.user.id))

    app.get('/invitations/:id', { schema: { params } }, async (request) => {
      const userId = request.user.id
      const { id } = request.params
      await settleTeams(prisma, id)
      const invitation = await prisma.invitation.findUnique({
        where: { challengeId_userId: { challengeId: id, userId } },
        include: {
          sender: player,
          challenge: { include: challengeInclude(userId) },
        },
      })
      if (!invitation) {
        throw new Refusal(404, 'introuvable')
      }
      const { challenge, sender, status } = invitation
      const isOver = challenge.endsAt <= new Date()
      return {
        ...(await toInvite(
          prisma,
          challenge,
          userId,
          isOver || status === 'cancelled',
        )),
        personal: { sender, status },
      }
    })

    app.post(
      '/invitations/:id/join',
      { schema: { params, body: joinBody } },
      (request) => {
        const { accountIds, teamId } = request.body
        const { id } = request.params
        const userId = request.user.id
        return joinChallenge(
          prisma,
          clients,
          userId,
          { id },
          accountIds,
          teamId,
        )
      },
    )

    app.put(
      '/invitations/:id/refusal',
      { schema: { params } },
      async (request, reply) => {
        const { id } = request.params
        await answerInvitation(
          prisma,
          id,
          request.user.id,
          'pending',
          'declined',
        )
        return reply.code(204).send()
      },
    )

    app.delete(
      '/invitations/:id/refusal',
      { schema: { params } },
      async (request, reply) => {
        const { id } = request.params
        await answerInvitation(
          prisma,
          id,
          request.user.id,
          'declined',
          'pending',
        )
        return reply.code(204).send()
      },
    )

    app.put(
      '/invitations/:id/block',
      { schema: { params } },
      async (request, reply) => {
        await blockSender(prisma, request.params.id, request.user.id)
        return reply.code(204).send()
      },
    )

    app.get('/invitation-settings', async (request) => {
      const { invitesFrom, blocks } = await prisma.user.findUniqueOrThrow({
        where: { id: request.user.id },
        include: { blocks: { include: { blocked: player } } },
      })
      return {
        from: invitesFrom,
        blocked: blocks.map(({ blocked }) => blocked),
      }
    })

    app.patch(
      '/invitation-settings',
      { schema: { body: z.object({ from: z.enum(InvitesFrom) }) } },
      async (request, reply) => {
        await prisma.user.update({
          where: { id: request.user.id },
          data: { invitesFrom: request.body.from },
        })
        return reply.code(204).send()
      },
    )

    app.delete(
      '/invitation-settings/blocked/:userId',
      { schema: { params: z.object({ userId: z.uuid() }) } },
      async (request, reply) => {
        await prisma.block.deleteMany({
          where: { userId: request.user.id, blockedId: request.params.userId },
        })
        return reply.code(204).send()
      },
    )
    return Promise.resolve()
  }
