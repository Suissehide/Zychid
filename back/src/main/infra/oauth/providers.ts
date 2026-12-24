import { z } from 'zod'

import type { Config } from '../../application/config'

export const PROVIDERS = ['discord', 'google'] as const
export type ProviderName = (typeof PROVIDERS)[number]

export interface Profile {
  subject: string
  displayName: string
  avatarUrl: string | null
}

export interface OAuthClient {
  authorizeUrl(params: {
    redirectUri: string
    state: string
    codeChallenge: string
  }): string
  fetchProfile(params: {
    redirectUri: string
    code: string
    codeVerifier: string
  }): Promise<Profile>
}

const ENDPOINTS = {
  discord: {
    authorize: 'https://discord.com/oauth2/authorize',
    token: 'https://discord.com/api/oauth2/token',
    profile: 'https://discord.com/api/users/@me',
    scope: 'identify',
    toProfile: z
      .object({
        id: z.string().min(1),
        username: z.string(),
        global_name: z.string().nullish(),
        avatar: z.string().nullish(),
      })
      .transform((user) => ({
        subject: user.id,
        displayName: user.global_name || user.username,
        avatarUrl: user.avatar
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
          : null,
      })),
  },
  google: {
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    profile: 'https://openidconnect.googleapis.com/v1/userinfo',
    scope: 'openid profile',
    toProfile: z
      .object({
        sub: z.string().min(1),
        name: z.string().optional(),
        picture: z.string().optional(),
      })
      .transform((user) => ({
        subject: user.sub,
        displayName: user.name || 'Joueur',
        avatarUrl: user.picture ?? null,
      })),
  },
}

const tokenSchema = z.object({ access_token: z.string().min(1) })

async function readJson(url: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(`${new URL(url).host} a répondu ${response.status}`)
  }
  return response.json()
}

function createClient(
  name: ProviderName,
  credentials: { clientId: string; clientSecret: string },
): OAuthClient {
  const endpoint = ENDPOINTS[name]
  return {
    authorizeUrl({ redirectUri, state, codeChallenge }) {
      const url = new URL(endpoint.authorize)
      url.search = new URLSearchParams({
        client_id: credentials.clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: endpoint.scope,
        state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
      }).toString()
      return url.toString()
    },
    async fetchProfile({ redirectUri, code, codeVerifier }) {
      const token = tokenSchema.parse(
        await readJson(endpoint.token, {
          method: 'POST',
          body: new URLSearchParams({
            client_id: credentials.clientId,
            client_secret: credentials.clientSecret,
            grant_type: 'authorization_code',
            code,
            redirect_uri: redirectUri,
            code_verifier: codeVerifier,
          }),
        }),
      )
      return endpoint.toProfile.parse(
        await readJson(endpoint.profile, {
          headers: { authorization: `Bearer ${token.access_token}` },
        }),
      )
    },
  }
}

export type OAuthClients = Partial<Record<ProviderName, OAuthClient>>

export function createOAuthClients(config: Config['providers']): OAuthClients {
  const clients: OAuthClients = {}
  for (const name of PROVIDERS) {
    const credentials = config[name]
    if (credentials) {
      clients[name] = createClient(name, credentials)
    }
  }
  return clients
}
