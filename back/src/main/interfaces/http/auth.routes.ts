import { createHash, randomBytes } from 'node:crypto'
import type { FastifyReply, FastifyRequest } from 'fastify'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { signIn } from '../../domain/accounts'
import {
  closeSession,
  findSessionUser,
  openSession,
} from '../../domain/sessions'
import { PROVIDERS, type Profile } from '../../infra/oauth/providers'
import {
  dropCookie,
  readCookie,
  SESSION,
  SESSION_SECONDS,
  writeCookie,
} from './cookies'
import type { Deps } from './server'

/** Compte créé par « npm run demo ». */
export const DEMO_SUBJECT = 'demo-leo'
const OAUTH = 'zychid-oauth'
const OAUTH_SECONDS = 600

/** Garde l'invitation et la page demandée, pour réessayer sans tout refaire. */
const failure = (erreur: string, { invite, next }: Partial<Pending> = {}) =>
  `/${erreur === 'invitation' ? 'inscription' : 'connexion'}?${new URLSearchParams(
    {
      erreur,
      ...(invite && { invitation: invite }),
      ...(next && { retour: next }),
    },
  )}`

/** Chemin interne seulement, jamais une autre adresse : sinon, l'accueil. */
const nextSchema = z
  .string()
  .max(500)
  .regex(/^\/(?![/\\])[\w\-/]*(\?[\w\-=&%.~+]*)?$/)
  .optional()
  .catch(undefined)

const pendingSchema = z.object({
  provider: z.enum(PROVIDERS),
  state: z.string(),
  codeVerifier: z.string(),
  invite: z.string().optional(),
  next: nextSchema,
})

function parsePending(cookie: string | undefined) {
  try {
    return pendingSchema.parse(JSON.parse(cookie ?? ''))
  } catch {
    return null
  }
}

type Pending = z.infer<typeof pendingSchema>

const isExpectedReturn = (
  pending: Pending | null,
  provider: string,
  state: string | undefined,
): pending is Pending =>
  pending?.provider === provider && pending.state === state

/** La session en cours ne change pas quand on ajoute une connexion au compte. */
async function finishSignIn(
  { prisma, config }: Deps,
  request: FastifyRequest,
  reply: FastifyReply,
  pending: Pending,
  profile: Profile,
) {
  const { provider, invite, next } = pending
  const origin = request.siteOrigin
  const current = await findSessionUser(
    prisma,
    readCookie(request, origin, SESSION),
  )
  const result = await signIn(prisma, {
    provider,
    profile,
    currentUserId: current?.id,
    inviteCode: invite,
    openSignup: config.openSignup,
  })
  if ('error' in result) {
    return failure(result.error, pending)
  }
  if (current) {
    return '/compte'
  }
  const token = await openSession(prisma, result.userId)
  writeCookie(reply, origin, SESSION, token, SESSION_SECONDS)
  return next ?? '/'
}

export const authRoutes =
  (deps: Deps): FastifyPluginAsyncZod =>
  (app) => {
    const { prisma, config, oauth } = deps
    const params = z.object({ provider: z.enum(PROVIDERS) })
    const redirectUri = (origin: string, provider: string) =>
      `${origin}/api/auth/${provider}/callback`

    app.get('/auth/providers', () => ({
      providers: PROVIDERS.filter((name) => oauth[name]),
      inviteRequired: !config.openSignup,
      passwordReset: Boolean(deps.sendMail),
      devLogin: config.devLogin,
    }))

    if (config.devLogin) {
      app.get('/auth/dev', async (request, reply) => {
        const demo = await prisma.identity.findUnique({
          where: {
            provider_subject: { provider: 'discord', subject: DEMO_SUBJECT },
          },
        })
        if (!demo) {
          return reply.code(404).send({ error: 'npm run demo' })
        }
        const token = await openSession(prisma, demo.userId)
        writeCookie(reply, request.siteOrigin, SESSION, token, SESSION_SECONDS)
        return reply.redirect('/')
      })
    }

    app.get(
      '/auth/:provider/start',
      {
        schema: {
          params,
          querystring: z.object({
            invite: z.string().max(64).optional(),
            next: nextSchema,
          }),
        },
      },
      (request, reply) => {
        const { provider } = request.params
        const client = oauth[provider]
        if (!client) {
          return reply.code(404).send({ error: 'fournisseur' })
        }
        const origin = request.siteOrigin
        const state = randomBytes(24).toString('base64url')
        const codeVerifier = randomBytes(48).toString('base64url')
        const pending = {
          provider,
          state,
          codeVerifier,
          invite: request.query.invite?.trim(),
          next: request.query.next,
        }
        writeCookie(
          reply,
          origin,
          OAUTH,
          JSON.stringify(pending),
          OAUTH_SECONDS,
        )
        return reply.redirect(
          client.authorizeUrl({
            redirectUri: redirectUri(origin, provider),
            state,
            codeChallenge: createHash('sha256')
              .update(codeVerifier)
              .digest('base64url'),
          }),
        )
      },
    )

    app.get(
      '/auth/:provider/callback',
      {
        schema: {
          params,
          querystring: z.object({
            code: z.string().optional(),
            state: z.string().optional(),
            error: z.string().optional(),
          }),
        },
      },
      async (request, reply) => {
        const { provider } = request.params
        const { code, state, error } = request.query
        const origin = request.siteOrigin
        const pending = parsePending(readCookie(request, origin, OAUTH))
        dropCookie(reply, origin, OAUTH)

        const client = oauth[provider]
        if (!(client && isExpectedReturn(pending, provider, state))) {
          return reply.redirect(failure('expiree'))
        }
        if (error || !code) {
          return reply.redirect(failure('annulee', pending))
        }

        const profile = await client
          .fetchProfile({
            redirectUri: redirectUri(origin, provider),
            code,
            codeVerifier: pending.codeVerifier,
          })
          .catch((err: unknown) => {
            request.log.error({ err, provider }, 'connexion impossible')
            return null
          })
        if (!profile) {
          return reply.redirect(failure('fournisseur', pending))
        }

        return reply.redirect(
          await finishSignIn(deps, request, reply, pending, profile),
        )
      },
    )

    app.post('/auth/sign-out', async (request, reply) => {
      const token = readCookie(request, request.siteOrigin, SESSION)
      if (token) {
        await closeSession(prisma, token)
      }
      dropCookie(reply, request.siteOrigin, SESSION)
      return reply.code(204).send()
    })

    return Promise.resolve()
  }
