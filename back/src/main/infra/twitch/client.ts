import { z } from 'zod'

const ID = 'https://id.twitch.tv/oauth2'
const HELIX = 'https://api.twitch.tv/helix'
const PER_CALL = 100
/** Twitch demande de vérifier chaque jeton toutes les heures. */
const CHECK_EVERY_MS = 3_600_000
/** Les seules catégories qui comptent, sous leur nom chez Twitch. */
const GAMES = {
  'League of Legends': 'lol',
  'Teamfight Tactics': 'tft',
} as const

export interface Channel {
  id: string
  login: string
}
export interface Stream {
  /** Identifiant de la chaîne. */
  channelId: string
  login: string
  game: 'lol' | 'tft'
  title: string
  viewers: number
  startedAt: string
  thumbnail: string
}
export interface TwitchClient {
  /** Pour relier une chaîne ; absent du faux Twitch de la démonstration. */
  link?: {
    authorizeUrl(params: { redirectUri: string; state: string }): string
    fetchChannel(params: {
      redirectUri: string
      code: string
    }): Promise<Channel>
  }
  /** Les chaînes en live sur LoL ou TFT, parmi celles demandées. */
  streams(channelIds: string[]): Promise<Stream[]>
}

const tokenSchema = z.object({ access_token: z.string().min(1) })
const usersSchema = z.object({
  data: z.tuple([z.object({ id: z.string().min(1), login: z.string() })]),
})
const streamsSchema = z.object({
  data: z.array(
    z.object({
      user_id: z.string(),
      user_login: z.string(),
      game_name: z.string(),
      title: z.string(),
      viewer_count: z.number(),
      started_at: z.string(),
      thumbnail_url: z.string(),
    }),
  ),
})

const call = (url: string, init: RequestInit = {}) =>
  fetch(url, { ...init, signal: AbortSignal.timeout(10_000) })

async function readJson(url: string, init?: RequestInit): Promise<unknown> {
  const response = await call(url, init)
  if (!response.ok) {
    throw new Error(`${new URL(url).host} a répondu ${response.status}`)
  }
  return response.json()
}

export function createTwitch({
  clientId,
  clientSecret,
}: {
  clientId: string
  clientSecret: string
}): TwitchClient {
  const getToken = async (params: Record<string, string>) => {
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      ...params,
    })
    const answer = await readJson(`${ID}/token`, { method: 'POST', body })
    return tokenSchema.parse(answer).access_token
  }
  const helix = (path: string, token: string) =>
    readJson(`${HELIX}${path}`, {
      headers: { authorization: `Bearer ${token}`, 'client-id': clientId },
    })

  /** Le jeton du site, revérifié toutes les heures et remplacé s'il ne vaut plus rien. */
  let site: { token: string; checkedAt: number } | undefined
  const siteToken = async () => {
    if (site && Date.now() - site.checkedAt < CHECK_EVERY_MS) {
      return site.token
    }
    const isValid =
      site &&
      (
        await call(`${ID}/validate`, {
          headers: { authorization: `OAuth ${site.token}` },
        })
      ).ok
    const token =
      site && isValid
        ? site.token
        : await getToken({ grant_type: 'client_credentials' })
    site = { token, checkedAt: Date.now() }
    return token
  }

  return {
    link: {
      authorizeUrl: ({ redirectUri, state }) =>
        `${ID}/authorize?${new URLSearchParams({
          client_id: clientId,
          redirect_uri: redirectUri,
          response_type: 'code',
          // Aucune permission : on veut seulement savoir à qui est la chaîne.
          scope: '',
          state,
          // Twitch montre toujours quelle chaîne va être reliée.
          force_verify: 'true',
        })}`,
      async fetchChannel({ redirectUri, code }) {
        const token = await getToken({
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
        })
        const [{ id, login }] = usersSchema.parse(
          await helix('/users', token),
        ).data
        // Le jeton du joueur ne sert plus. S'il reste valide, il expire en quelques heures.
        await call(`${ID}/revoke`, {
          method: 'POST',
          body: new URLSearchParams({ client_id: clientId, token }),
        }).catch(() => undefined)
        return { id, login }
      },
    },
    async streams(channelIds) {
      const found: Stream[] = []
      for (let from = 0; from < channelIds.length; from += PER_CALL) {
        const query = new URLSearchParams(
          channelIds.slice(from, from + PER_CALL).map((id) => ['user_id', id]),
        )
        query.set('first', String(PER_CALL))
        const answer = await helix(
          `/streams?${query}`,
          await siteToken(),
        ).catch((error) => {
          // Le prochain essai repart avec un jeton neuf.
          site = undefined
          throw error
        })
        for (const one of streamsSchema.parse(answer).data) {
          const game = GAMES[one.game_name as keyof typeof GAMES]
          if (game) {
            found.push({
              channelId: one.user_id,
              login: one.user_login,
              game,
              title: one.title.trim(),
              viewers: one.viewer_count,
              startedAt: one.started_at,
              thumbnail: one.thumbnail_url
                .replace('{width}', '640')
                .replace('{height}', '360'),
            })
          }
        }
      }
      return found
    },
  }
}
