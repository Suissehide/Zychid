import { LIVE, type Player, read } from '@zychid/ui/site/api'

export const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'] as const
export type Role = (typeof ROLES)[number]

/** Choisis à la création, fixés pour tout le run. */
export interface Settings {
  starters: number
  loyalty: number
  energy: number
  isHardcore: boolean
  role: Role | null
  /** Parti du tirage commun de son groupe. */
  isShared: boolean
}
/** Les mêmes que dans back/src/main/domain/nuzlol/engine.ts. */
export const DEFAULTS: Settings = {
  starters: 5,
  loyalty: 10,
  energy: 5,
  isHardcore: false,
  role: null,
  isShared: false,
}
export interface Member {
  championId: number
  loyalty: number
  energy: number
  rest: number
}
export interface Fallen {
  championId: number
  cause: 'died' | 'left' | 'linked'
  game: number
}
export interface RunEvent {
  type: 'captured' | 'died' | 'left' | 'linked' | 'locked' | 'over'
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
  settings: Settings
  isSoul: boolean
  /** Soul Link : le partenaire n'est pas encore là. */
  isWaiting: boolean
  /** Roulettes gagnées qui attendent d'être lancées. */
  spins: number
  lastGame: Game | null
}
export interface Run extends RunCard {
  isMine: boolean
  soul: {
    /** À envoyer au partenaire ; seulement pour le joueur, tant qu'il attend. */
    code: string | null
    /** Vide s'il n'est pas là, ou si son run est privé pour le visiteur. */
    partner: { runId: string; name: string; player: Player } | null
    /** Paires faites depuis le départ, mortes comprises. */
    links: { mine: number; theirs: number }[]
  } | null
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
  /** Même départ pour tous : le tirage commun ; vide sinon. */
  draw: number[]
  members: Player[]
  invite: { code: string; expiresAt: string } | null
  runs: RunCard[]
  activity: (Game & { runId: string; player: string })[]
}
export interface Invite {
  name: string
  owner: Player
  isExpired: boolean
  isShared: boolean
  groupId: string | null
  members: Player[]
}

export const queries = {
  runs: read<RunCard[]>('/runs'),
  friends: read<RunCard[]>('/runs/friends'),
  groups:
    read<
      {
        id: string
        name: string
        isShared: boolean
        _count: { members: number; runs: number }
      }[]
    >('/groups'),
  run: (id: string) => ({ ...read<Run>(`/runs/${id}`), ...LIVE }),
  group: (id: string) => ({ ...read<Group>(`/groups/${id}`), ...LIVE }),
  invite: (code: string) => read<Invite>(`/invites/${code}`),
  soul: (code: string) =>
    read<{ player: string; name: string; settings: Settings }>(`/soul/${code}`),
}
