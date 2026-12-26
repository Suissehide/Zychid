import { QueryClient, queryOptions, useQuery } from '@tanstack/react-query'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  constructor(status: number, code: string) {
    super(code)
    this.status = status
    this.code = code
  }
}

export async function api<T = void>(
  path: string,
  method = 'GET',
  body?: object,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
  })
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({ error: 'interne' }))
    throw new ApiError(response.status, error)
  }
  return response.status === 204 ? (undefined as T) : response.json()
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, error) =>
        count < 2 && !(error instanceof ApiError && error.status < 500),
    },
  },
})

export type Provider = 'discord' | 'google'
export type Locale = 'fr' | 'en'

export interface Me {
  id: string
  displayName: string
  avatarUrl: string | null
  locale: Locale
  providers: Provider[]
}
export interface Player {
  id: string
  displayName: string
  avatarUrl: string | null
}
export interface RiotAccount {
  id: string
  gameName: string
  tagLine: string
  region: string
  tier: string | null
  division: string | null
  leaguePoints: number | null
  activeRuns: { id: string; name: string }[]
  activeChallenges: { id: string; name: string }[]
}
export interface Claim {
  gameName: string
  tagLine: string
  region: string
  currentIconId: number
  iconId: number
  expiresAt: string
  takenByOther: boolean
}
export const read = <T>(path: string, staleTime?: number) =>
  queryOptions({
    queryKey: path.slice(1).split('/'),
    queryFn: () => api<T>(path),
    ...(staleTime === undefined ? {} : { staleTime }),
  })

/** Relu chaque minute tant que la page est ouverte. */
export const LIVE = { refetchInterval: 60_000 }

export const queries = {
  me: queryOptions({
    queryKey: ['me'],
    queryFn: () =>
      api<Me>('/me').catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          return null
        }
        throw error
      }),
    staleTime: 5 * 60_000,
  }),
  providers: read<{
    providers: Provider[]
    inviteRequired: boolean
    devLogin: boolean
  }>('/auth/providers', Number.POSITIVE_INFINITY),
  champions: read<{
    version: string
    champions: { id: number; key: string; fr: string; en: string }[]
  }>('/champions', Number.POSITIVE_INFINITY),
  accounts: read<RiotAccount[]>('/riot/accounts'),
  claim: read<{ claim: Claim | null }>('/riot/claim'),
}

export const useMe = () => useQuery(queries.me).data ?? null
export const refresh = (...queryKey: string[]) =>
  queryClient.invalidateQueries({ queryKey })
