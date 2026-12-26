import { LIVE, type Player, read } from '@zychid/ui/site/api'

export interface Rank {
  tier: string | null
  division: string | null
  leaguePoints: number | null
}
/** Les dates des lectures et des parties sont en millisecondes. */
export interface Reading extends Rank {
  at: number
}
export interface Game {
  matchId: string
  championId: number
  win: boolean
  kills: number
  deaths: number
  assists: number
  cs: number
  vision: number
  duration: number
  teamId: number
  startedAt: number
  endedAt: number
  /** Inconnus si plusieurs parties ont fini entre deux lectures du rang. */
  lp: number | null
}
/** Une ligne du classement, donc un compte, sans ses parties. */
export interface Row extends Player {
  /** Le joueur : la même valeur sur les lignes de tous ses comptes. */
  userId: string
  /** Le Riot ID, seulement si le joueur engage plusieurs comptes. */
  alias: string | null
  account: { gameName: string; tagLine: string; region: string } | null
  /** Vide tant que le joueur n'est pas classé. */
  place: number | null
  move: number
  rank: Reading | null
  points: number | null
  start: Reading | null
  best: Reading | null
  gain: number | null
  wins: number
  losses: number
  /** Positive pour des victoires, négative pour des défaites. */
  streak: number
  isFull: boolean
  champion: number | null
}
export interface Racer extends Row {
  games: Game[]
  curve: Reading[]
}
export type RankBy = 'final' | 'progress'
export interface Rules {
  name: string
  startsAt: string
  endsAt: string
  maxGames: number
  rankBy: RankBy
  isPublic: boolean
}
export interface Head extends Rules {
  id: string
  isClosed: boolean
  owner: Player
  isOwner: boolean
  isIn: boolean
  isFavourite: boolean
}
export interface Card extends Head {
  players: (Row & { played: number })[]
}
export interface Challenge extends Head {
  readAt: string | null
  readFailed: boolean
  invite: { code: string; expiresAt: string } | null
  players: Racer[]
}
export interface Invite {
  name: string
  owner: Player
  startsAt: string
  endsAt: string
  maxGames: number
  rankBy: RankBy
  isExpired: boolean
  challengeId: string | null
  players: Player[]
}

export const queries = {
  challenges: read<Card[]>('/challenges'),
  challenge: (id: string) => ({
    ...read<Challenge>(`/challenges/${id}`),
    ...LIVE,
  }),
  invite: (code: string) => read<Invite>(`/challenge-invites/${code}`),
}
