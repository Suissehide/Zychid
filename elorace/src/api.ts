import { queryOptions } from '@tanstack/react-query'
import { api, LIVE, type Player, read } from '@zychid/ui/site/api'

export interface Rank {
  tier: string | null
  division: string | null
  leaguePoints: number | null
}
/** Les dates des lectures et des parties sont en millisecondes. */
export interface Reading extends Rank {
  at: number
}
export interface Played {
  matchId: string
  /** Sur TFT, un top 4. */
  win: boolean
  duration: number
  startedAt: number
  endedAt: number
  /** Inconnus si plusieurs parties ont fini entre deux lectures du rang. */
  lp: number | null
}
export interface LolGame extends Played {
  championId: number
  kills: number
  deaths: number
  assists: number
  cs: number
  vision: number
  teamId: number
}
export interface TftGame extends Played {
  /** De 1 à 8. */
  placement: number
  set: number
  level: number
  /** Le trait principal d'abord. */
  traits: { id: string; units: number }[]
  /** Les unités les plus équipées d'abord. */
  units: { id: string; stars: number }[]
}
export type GameId = 'lol' | 'tft'

export type Emblem =
  | 'hourglass'
  | 'checker'
  | 'bolt'
  | 'ring'
  | 'cross'
  | 'waves'
  | 'star'
  | 'sunset'
export interface TeamBase {
  id: string
  name: string
  emblem: Emblem
}
/** Une équipe à sa place au classement. */
export interface Team extends TeamBase {
  /** Rang donné par l'organisateur dans la liste. */
  order: number
  /** Vide sans joueur, ou en rang final tant que quelqu'un n'est pas classé. */
  place: number | null
  move: number
  /** LP pris par tous ses joueurs. */
  total: number
  /** Rang moyen, en points. */
  points: number | null
  /** Les joueurs qui entrent dans la moyenne : ils ont assez joué. */
  counted: string[]
  wins: number
  losses: number
  average: number | null
  /** Partis après le début : leurs LP ne comptent plus. */
  gone: (Player & { at: string })[]
}
export interface TeamsInput {
  size: number
  list: (Omit<TeamBase, 'id'> & { id?: string })[]
}

/** Le live du joueur sur Twitch. */
export interface Live {
  login: string
  title: string
  viewers: number
  startedAt: string
  /** Vide si Twitch n'en a pas. */
  thumbnail: string
}
export interface TwitchLinkState {
  /** Faux tant que le site n'est pas déclaré chez Twitch. */
  canLink: boolean
  channel: { login: string; isShown: boolean } | null
}

/** Une ligne du classement, donc un compte, sans ses parties. */
export interface Row extends Player {
  /** Le joueur : la même valeur sur les lignes de tous ses comptes. */
  userId: string
  /** Vide en solo. */
  teamId: string | null
  /** Le Riot ID, seulement si le joueur engage plusieurs comptes. */
  alias: string | null
  account: {
    id: string
    gameName: string
    tagLine: string
    region: string
  } | null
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
  /** Place moyenne, sur TFT. */
  average: number | null
  /** Le plus joué : un champion sur LoL, une unité sur TFT. */
  champion: number | null
  unit: { id: string; games: number; stars: number } | null
  /** Seulement pendant le défi, sur son jeu, et sur la ligne la mieux placée. */
  live: Live | null
}
export interface Racer<G extends Played = Played> extends Row {
  games: G[]
  curve: Reading[]
}
export type RankBy = 'final' | 'progress'
export interface Rules {
  game: GameId
  name: string
  startsAt: string
  endsAt: string
  maxGames: number
  rankBy: RankBy
  isPublic: boolean
}
/** Ce qu'envoie le formulaire ; sans équipes, le défi est en solo. */
export interface Plan extends Rules {
  teams: TeamsInput | null
}
export interface Head extends Rules {
  id: string
  /** Joueurs au plus par équipe ; vide en solo. */
  teamSize: number | null
  /** Dans l'ordre du classement ; aucune en solo. */
  teams: Team[]
  isClosed: boolean
  owner: Player
  isOwner: boolean
  isIn: boolean
  isFavourite: boolean
}
export interface Card extends Head {
  players: (Row & { played: number })[]
}
/** Un défi dans OBS, vu par le joueur qui stream. */
export interface Overlay extends Card {
  meId: string
}
interface Page extends Head {
  /** Pour l'incrustation dans OBS, seulement si je suis inscrit. */
  overlayKey: string | null
  readAt: string | null
  readFailed: boolean
  /** Quand on pourra redemander une lecture ; vide si c'est déjà possible. */
  nextReadAt: string | null
  invite: { code: string; expiresAt: string } | null
  /** Le salon Discord qui reçoit les messages, pour les inscrits. */
  discord: string | null
}
export interface LolChallenge extends Page {
  game: 'lol'
  players: Racer<LolGame>[]
}
export interface TftChallenge extends Page {
  game: 'tft'
  players: Racer<TftGame>[]
}
export type Challenge = LolChallenge | TftChallenge

export interface TftAccount extends Rank {
  id: string
  /** Vide si Riot n'a pas répondu. */
  hasPlayed: boolean | null
}
export interface Invite {
  game: GameId
  name: string
  owner: Player
  startsAt: string
  endsAt: string
  maxGames: number
  rankBy: RankBy
  isExpired: boolean
  challengeId: string | null
  players: Player[]
  teamSize: number | null
  teams: InviteTeam[]
}
/** Une invitation envoyée à mon pseudo, pas par lien. */
export interface PersonalInvite extends Invite {
  personal: { sender: Player; status: 'pending' | 'declined' | 'cancelled' }
}
export interface ReceivedInvite
  extends Pick<Rules, 'name' | 'game' | 'startsAt' | 'endsAt'> {
  challengeId: string
  players: number
  sender: Player
  sentAt: string
}
export interface SentInvite extends Player {
  sentAt: string
  status: 'pending' | 'declined' | 'joined'
}
/** Un joueur trouvé, ou avec qui j'ai déjà joué. */
export interface Found extends Player {
  /** Le nombre de défis avec moi. */
  shared: number
  /** Seulement si deux joueurs trouvés ont le même pseudo. */
  riotId: string | null
  /** « closed » : ce joueur n'accepte pas mes invitations. */
  state: 'free' | 'in' | 'invited' | 'declined' | 'closed'
}
export type InvitesFrom = 'everyone' | 'friends' | 'nobody'
export interface InviteSettings {
  from: InvitesFrom
  blocked: Player[]
}
/** Ce qui a bougé depuis ma dernière visite. */
export interface News {
  id: string
  kind: 'passed' | 'lead' | 'accepted' | 'declined'
  challengeId: string
  challenge: string
  players: number
  /** Le joueur ou l'équipe dont on parle. */
  name: string
  isTeam: boolean
  /** Ma place, pour un dépassement. */
  place: number | null
  /** LP à rattraper, quand la 1re place change. */
  gap: number | null
  isBack: boolean
  at: string
}
export interface NotificationSettings {
  showNews: boolean
  discordMentions: boolean
  hasDiscord: boolean
}
export interface InviteTeam extends TeamBase {
  /** Le dernier arrivé à la fin. */
  members: (Player & { rank: Rank | null })[]
}

export type Role = 'TOP' | 'JUNGLE' | 'MIDDLE' | 'BOTTOM' | 'UTILITY'
export type LolQueue = 'solo' | 'flex' | 'normal' | 'aram'
export interface PlayerPage {
  player: Player
  isMe: boolean
  /** Comptes que le joueur ne montre pas. */
  hidden: number
  accounts: ProfileAccount[]
}
export interface ProfileAccount {
  id: string
  gameName: string
  tagLine: string
  region: string
  isHidden: boolean
  ranks: Record<GameId, Rank>
}
/** Une file classée, avec son bilan de la saison. */
export interface League extends Rank {
  wins: number
  losses: number
}
interface Profile {
  readAt: string | null
  nextReadAt: string | null
  readFailed: boolean
  /** Pendant une lecture : les parties lues, sur celles qui manquaient. */
  reading: { done: number; total: number } | null
  leagues: { main: League; flex?: League } | null
  best: Reading | null
  curve: Reading[]
}
export interface ProfileGame extends LolGame {
  /** Sa place dans la liste des joueurs de la partie. */
  seat: number
  queue: LolQueue
  remake: boolean
  role: Role | null
  damage: number
  /** Six emplacements, zéro pour un vide. */
  items: number[]
  /** Part des kills de son équipe où il était. */
  share: number
  /** Le champion en face, à son poste. */
  foe: number | null
}
/** Les parties vont de la plus récente à la plus ancienne. */
export interface LolProfile extends Profile {
  mates: { key: number; name: string; games: number; wins: number }[]
  games: ProfileGame[]
}
export interface TftProfile extends Profile {
  games: TftGame[]
}
export interface MatchPlayer {
  name: string
  championId: number
  teamId: number
  role: Role | null
  win: boolean
  kills: number
  deaths: number
  assists: number
  cs: number
  vision: number
  damage: number
  gold: number
  items: number[]
}

const READING_MS = 3000
const profile = <T extends Profile>(id: string, game: GameId) =>
  queryOptions({
    ...read<T>(`/profiles/${id}/${game}`),
    // Pendant une lecture, la page se remplit sous les yeux du joueur.
    refetchInterval: ({ state }) =>
      state.data?.reading ? READING_MS : LIVE.refetchInterval,
  })

export const queries = {
  player: (id: string) => read<PlayerPage>(`/players/${id}`),
  lolProfile: (id: string) => profile<LolProfile>(id, 'lol'),
  tftProfile: (id: string) => profile<TftProfile>(id, 'tft'),
  /** Les dix joueurs de quelques parties : une partie finie ne change plus. */
  matches: (id: string, ids: string[]) =>
    queryOptions({
      queryKey: ['matches', id, ...ids],
      queryFn: () =>
        api<{ matchId: string; players: MatchPlayer[] }[]>(
          `/profiles/${id}/lol/matches?ids=${ids.join(',')}`,
        ),
      staleTime: Number.POSITIVE_INFINITY,
    }),
  items: read<{ id: number; fr: string; en: string }[]>(
    '/items',
    Number.POSITIVE_INFINITY,
  ),
  challenges: read<Card[]>('/challenges'),
  challenge: (id: string) => ({
    ...read<Challenge>(`/challenges/${id}`),
    ...LIVE,
  }),
  overlay: (key: string) => read<Overlay>(`/overlays/challenges/${key}`),
  tftAccounts: read<TftAccount[]>('/tft/accounts', 5 * 60_000),
  twitch: read<TwitchLinkState>('/twitch'),
  invite: (code: string) => read<Invite>(`/challenge-invites/${code}`),
  invitation: (id: string) => read<PersonalInvite>(`/invitations/${id}`),
  received: { ...read<ReceivedInvite[]>('/invitations'), ...LIVE },
  sent: (id: string) => read<SentInvite[]>(`/challenges/${id}/invitations`),
  found: (id: string, pseudo: string) =>
    read<Found[]>(
      `/challenges/${id}/players?pseudo=${encodeURIComponent(pseudo)}`,
    ),
  news: { ...read<News[]>('/news'), ...LIVE },
  notificationSettings: read<NotificationSettings>('/notification-settings'),
  inviteSettings: read<InviteSettings>('/invitation-settings'),
}
