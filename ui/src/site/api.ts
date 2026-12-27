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
/** Les façons de se connecter : un fournisseur, ou e-mail et mot de passe. */
export type SignIn = Provider | 'email'
/**
 * Langues proposées, chacune dans sa propre langue. Pour en ajouter une : la mettre ici
 * et dans l'enum Locale de back/prisma/schema.prisma, puis `npm run check` liste
 * les textes à traduire.
 */
export const LANGUAGES = { fr: 'Français', en: 'English' }
export type Locale = keyof typeof LANGUAGES
export const isLocale = (value: string): value is Locale =>
  Object.keys(LANGUAGES).includes(value)

export interface Me {
  id: string
  displayName: string
  avatarUrl: string | null
  locale: Locale
  providers: SignIn[]
  /** Adresse de la connexion par e-mail. */
  email: string | null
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
  /** Quand on pourra redemander le rang ; vide si c'est déjà possible. */
  nextReadAt: string | null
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
    /** Le site peut envoyer un lien « mot de passe oublié ». */
    passwordReset: boolean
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
