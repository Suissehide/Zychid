import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { Refusal } from '../../domain/errors'
import { groupRuns, RUN_INCLUDE, toRunPage } from '../../domain/nuzlol/views'
import { previewPage } from '../../domain/previews'
import type { Deps } from './server'
import { currentUser } from './session'

const player = { select: { id: true, displayName: true, avatarUrl: true } }

/** Lisible sans compte, par lien. */
export const publicRoutes =
  ({ prisma, champions, tft }: Deps): FastifyPluginAsyncZod =>
  (app) => {
    const params = z.object({ id: z.uuid() })

    app.get('/champions', async (_, reply) => {
      const list = await champions().catch(() => {
        throw new Refusal(503, 'riot')
      })
      reply.header('cache-control', 'public, max-age=3600')
      return list
    })

    /** Les unités et les traits du set en cours. */
    app.get('/tft/set', async (_, reply) => {
      const set = await tft().catch(() => {
        throw new Refusal(503, 'riot')
      })
      reply.header('cache-control', 'public, max-age=3600')
      return set
    })

    /** Le proxy y envoie les robots de Discord, WhatsApp et autres : voir deploy/web/Caddyfile. */
    app.get(
      '/apercu/*',
      { schema: { params: z.object({ '*': z.string().max(200) }) } },
      async (request, reply) =>
        reply
          .type('text/html; charset=utf-8')
          .header('cache-control', 'public, max-age=300')
          .send(
            await previewPage(
              prisma,
              champions,
              request.siteOrigin,
              request.params['*'],
            ),
          ),
    )

    app.get('/runs/:id', { schema: { params } }, async (request) => {
      const viewer = await currentUser(prisma, request)
      const run = await prisma.run.findUnique({
        where: { id: request.params.id },
        include: RUN_INCLUDE,
      })
      if (!run) {
        throw new Refusal(404, 'introuvable')
      }
      const page = await toRunPage(prisma, run, viewer?.id)
      if (!(run.isPublic || page.isMine || page.group)) {
        throw new Refusal(403, 'prive')
      }
      return page
    })

    app.get('/groups/:id', { schema: { params } }, async (request) => {
      const viewer = await currentUser(prisma, request)
      const group = await prisma.group.findUnique({
        where: { id: request.params.id },
        include: { owner: player, members: { include: { user: player } } },
      })
      if (!group) {
        throw new Refusal(404, 'introuvable')
      }
      const isMember = group.members.some((m) => m.userId === viewer?.id)
      if (group.isPrivate && !isMember) {
        throw new Refusal(403, 'prive')
      }
      return {
        id: group.id,
        name: group.name,
        isPrivate: group.isPrivate,
        owner: group.owner,
        isOwner: group.ownerId === viewer?.id,
        isMember,
        members: group.members.map((member) => member.user),
        invite: isMember
          ? {
              code: group.inviteCode,
              expiresAt: group.inviteExpiresAt.toISOString(),
            }
          : null,
        ...(await groupRuns(prisma, group.id, isMember)),
      }
    })

    app.get(
      '/invites/:code',
      { schema: { params: z.object({ code: z.string().max(64) }) } },
      async (request) => {
        const viewer = await currentUser(prisma, request)
        const group = await prisma.group.findUnique({
          where: { inviteCode: request.params.code },
          include: { owner: player, members: { include: { user: player } } },
        })
        if (!group) {
          throw new Refusal(404, 'introuvable')
        }
        const isMember = group.members.some((m) => m.userId === viewer?.id)
        const isExpired = group.inviteExpiresAt < new Date()
        return {
          name: group.name,
          owner: group.owner,
          isExpired,
          groupId: isMember ? group.id : null,
          members: isExpired ? [] : group.members.map((m) => m.user),
        }
      },
    )

    return Promise.resolve()
  }
