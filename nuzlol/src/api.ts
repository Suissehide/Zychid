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
export interface Member {
  championId: number
  loyalty: number
  energy: number
  rest: number
}
export interface Fallen {
  championId: number
  cause: 'died' | 'left'
  game: number
}
export interface RunEvent {
  type: 'captured' | 'died' | 'left' | 'locked' | 'over'
  championId?: number
}
export interface Game {
  matchId: string
  number: number | null
  championId: number
  win: boolean
  remake: boolean
  kills: number
  deaths: number
  assists: number
  cs: number
  /** Champions qui ont tué le joueur, une fois par mort. */
  killedBy: number[]
  /** Champions dans l'équipe au début de la partie. */
  team: number[]
  duration: number
  endedAt: string
  events: RunEvent[]
  /** Vide si la roulette n'était pas en jeu. */
  roulette: {
    candidates: { championId: number; kills: number }[]
    /** Caché tant que le joueur ne l'a pas lancée. */
    winner: number | null
    isSpun: boolean
  } | null
}
export interface RunCard {
  id: string
  name: string
  player: Player
  group: { id: string; name: string } | null
  isPublic: boolean
  startedAt: string
  endedAt: string | null
  team: Member[]
  storage: Member[]
  fallen: Fallen[]
  wins: number
  captures: number
  games: number
  /** La prochaine partie met la roulette en jeu. */
  roulette: boolean
  /** Roulettes gagnées qui attendent d'être lancées. */
  spins: number
  lastGame: Game | null
}
export interface Run extends RunCard {
  isMine: boolean
  starters: number[]
  queues: number[]
  captureOn: 'kills' | 'assists'
  readAt: string | null
  readFailed: boolean
  groupRank: number | null
  history: Game[]
  /** Runs finis du même joueur, du plus récent au plus ancien. */
  past: { id: string; name: string; wins: number; endedAt: string }[]
}
export interface Group {
  id: string
  name: string
  isPrivate: boolean
  owner: Player
  isOwner: boolean
  isMember: boolean
  members: Player[]
  invite: { code: string; expiresAt: string } | null
  runs: RunCard[]
  activity: (Game & { runId: string; player: string })[]
}
export interface Invite {
  name: string
  owner: Player
  isExpired: boolean
  groupId: string | null
  members: Player[]
}

const read = <T>(path: string, staleTime?: number) =>
  queryOptions({
    queryKey: path.slice(1).split('/'),
    queryFn: () => api<T>(path),
    ...(staleTime === undefined ? {} : { staleTime }),
  })

const LIVE = { refetchInterval: 60_000 }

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
  runs: read<RunCard[]>('/runs'),
  friends: read<RunCard[]>('/runs/friends'),
  groups:
    read<
      { id: string; name: string; _count: { members: number; runs: number } }[]
    >('/groups'),
  run: (id: string) => ({ ...read<Run>(`/runs/${id}`), ...LIVE }),
  group: (id: string) => ({ ...read<Group>(`/groups/${id}`), ...LIVE }),
  invite: (code: string) => read<Invite>(`/invites/${code}`),
}

export const useMe = () => useQuery(queries.me).data ?? null
export const refresh = (...queryKey: string[]) =>
  queryClient.invalidateQueries({ queryKey })
