import { LIVE, type Player, read } from '@zychid/ui/site/api'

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
  /** Vide si aucune roulette n'était cachée dans la partie. */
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
  /** Quand on pourra redemander une lecture ; vide si c'est déjà possible. */
  nextReadAt: string | null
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

export interface ChampionRow {
  championId: number
  games: number
  wins: number
  winrate: number
  kills: number
  deaths: number
  assists: number
  kda: number
  cs: number
  minutes: number
}
export interface BestFeat {
  value: number
  championId?: number
  run: { id: string; name: string; isOver: boolean }
}
/** Tous les runs du joueur réunis ; une partie commune à deux runs compte une fois. */
export interface Summary {
  runs: number
  over: number
  games: number
  wins: number
  minutes: number
  captures: number
  died: number
  left: number
  records: Record<
    'wins' | 'games' | 'captures' | 'streak' | 'survival' | 'kills',
    BestFeat | null
  >
  /** Du plus joué au moins joué. */
  champions: (ChampionRow & { lost: number })[]
}

export const queries = {
  runs: read<RunCard[]>('/runs'),
  summary: read<Summary>('/runs/summary'),
  friends: read<RunCard[]>('/runs/friends'),
  groups:
    read<
      { id: string; name: string; _count: { members: number; runs: number } }[]
    >('/groups'),
  run: (id: string) => ({ ...read<Run>(`/runs/${id}`), ...LIVE }),
  group: (id: string) => ({ ...read<Group>(`/groups/${id}`), ...LIVE }),
  invite: (code: string) => read<Invite>(`/invites/${code}`),
}
