import type { DiscordChannel, Locale } from '../../../generated/client'
import type { Rank } from '../elorace/ranking'

/** Un pseudo ou un nom de défi ne doit pas changer la mise en forme. */
export const plain = (text: string) =>
  text.replace(/[\\*_~`|<>[\]#]/g, (sign) => `\\${sign}`)

/** Chaque lecteur voit la date à son heure. */
const day = (date: Date) => `<t:${Math.floor(date.getTime() / 1000)}:D>`
const moment = (date: Date) => `<t:${Math.floor(date.getTime() / 1000)}:f>`

export const usernameOf = ({ runId }: Pick<DiscordChannel, 'runId'>) =>
  runId ? 'Nuzlol' : 'Elorace'

const TIERS: Record<Locale, Record<string, string>> = {
  fr: {
    IRON: 'Fer',
    BRONZE: 'Bronze',
    SILVER: 'Argent',
    GOLD: 'Or',
    PLATINUM: 'Platine',
    EMERALD: 'Émeraude',
    DIAMOND: 'Diamant',
    MASTER: 'Maître',
    GRANDMASTER: 'Grand Maître',
    CHALLENGER: 'Challenger',
  },
  en: {
    IRON: 'Iron',
    BRONZE: 'Bronze',
    SILVER: 'Silver',
    GOLD: 'Gold',
    PLATINUM: 'Platinum',
    EMERALD: 'Emerald',
    DIAMOND: 'Diamond',
    MASTER: 'Master',
    GRANDMASTER: 'Grandmaster',
    CHALLENGER: 'Challenger',
  },
}
const APEX = ['MASTER', 'GRANDMASTER', 'CHALLENGER']

export const rankName = (
  locale: Locale,
  { tier, division, leaguePoints }: Rank,
) => {
  const name = TIERS[locale][tier ?? ''] ?? ''
  const step = APEX.includes(tier ?? '') ? name : `${name} ${division}`
  return `${step}, ${leaguePoints ?? 0} LP`
}

const many = (count: number, one: string, more: string) =>
  `${count} ${count > 1 ? more : one}`
const manyEn = (count: number, one: string, more: string) =>
  `${count} ${count === 1 ? one : more}`
export const signed = (value: number) =>
  value > 0 ? `+${value}` : String(value).replace('-', '−')

interface Start {
  name: string
  endsAt: Date
  maxGames: number
  units: number
  isTeamed: boolean
}
interface Leader {
  name: string
  score: string
  second?: { name: string; gap: number }
}
interface Result {
  challenge: string
  winners: string[]
  units: number
  gain: number | null
  games: number
}
interface Death {
  champion: string
  player: string
  /** Mort à la place d'un champion qui n'était pas dans l'équipe. */
  isPlayed: boolean
  /** Vide si d'autres parties ont suivi. */
  left: number | null
}
interface Over {
  run: string
  player: string
  wins: number
  captures: number
  games: number
  last: string | null
}

const fr = {
  test: (name: string) => ({
    title: 'Ça marche',
    text: `Les messages de ${plain(name)} arriveront ici.`,
  }),
  seeChallenge: 'Voir le défi',
  seeResult: 'Voir le classement final',
  seeRun: 'Voir le run',
  start: ({ name, endsAt, maxGames, units, isTeamed }: Start) => ({
    title: 'C’est parti',
    text: `${plain(name)} commence. ${isTeamed ? many(units, 'équipe', 'équipes') : many(units, 'joueur', 'joueurs')}, ${many(maxGames, 'partie', 'parties')} max, jusqu’au ${day(endsAt)}. Tilt interdit.`,
  }),
  leader: ({ name, score, second }: Leader) => ({
    title: `${plain(name)} prend la 1re place`,
    text:
      second && second.gap > 0
        ? `${score}. ${plain(second.name)} est à ${second.gap} LP derrière.`
        : `${score}.`,
  }),
  lastDay: (name: string, endsAt: Date) => ({
    title: 'Ça finit demain',
    text: `Dernière partie comptée dans ${plain(name)} : ${moment(endsAt)}.`,
  }),
  result: ({ challenge, winners, units, gain, games }: Result) => ({
    title:
      winners.length > 1
        ? `GG ${winners.map(plain).join(' et ')}, à égalité`
        : winners[0]
          ? `GG ${plain(winners[0])}, 1re place sur ${units}`
          : 'C’est fini',
    text:
      winners.length === 1 && gain !== null
        ? `${signed(gain)} LP en ${many(games, 'partie', 'parties')}. ${plain(challenge)}, c’est plié.`
        : `${plain(challenge)}, c’est plié.`,
  }),
  death: ({ champion, player, isPlayed, left }: Death) => ({
    title: `RIP ${champion}`,
    text: [
      isPlayed
        ? `${plain(player)} a perdu sa partie avec ce champion.`
        : `${plain(player)} a perdu avec un champion hors de son équipe.`,
      ...(left === null
        ? []
        : [
            left === 0
              ? 'Plus aucun champion en vie.'
              : `Il lui reste ${many(left, 'champion', 'champions')} en vie.`,
          ]),
    ].join(' '),
  }),
  capture: (champion: string, player: string, run: string) => ({
    title: `${champion} change de camp`,
    text: `${plain(player)} capture un champion de plus dans ${plain(run)}.`,
  }),
  linked: (champion: string, player: string) => ({
    title: `RIP ${champion}`,
    text: `Soul Link : ${plain(player)} perd aussi ce champion, son partenaire a perdu l’autre moitié de la paire.`,
  }),
  over: ({ run, player, wins, captures, games, last }: Over) => ({
    title: `GG ${plain(player)}, run terminé`,
    text: `${plain(run)} finit à ${many(wins, 'victoire', 'victoires')} et ${many(captures, 'capture', 'captures')}, en ${many(games, 'partie', 'parties')}.${last ? ` Dernier champion debout : ${last}.` : ''}`,
  }),
}

const en: typeof fr = {
  test: (name) => ({
    title: 'It works',
    text: `Messages about ${plain(name)} will land here.`,
  }),
  seeChallenge: 'See the challenge',
  seeResult: 'See the final standings',
  seeRun: 'See the run',
  start: ({ name, endsAt, maxGames, units, isTeamed }) => ({
    title: 'Here we go',
    text: `${plain(name)} starts now. ${isTeamed ? manyEn(units, 'team', 'teams') : manyEn(units, 'player', 'players')}, ${manyEn(maxGames, 'game', 'games')} max, until ${day(endsAt)}. No tilting.`,
  }),
  leader: ({ name, score, second }) => ({
    title: `${plain(name)} takes 1st place`,
    text:
      second && second.gap > 0
        ? `${score}. ${plain(second.name)} is ${second.gap} LP behind.`
        : `${score}.`,
  }),
  lastDay: (name, endsAt) => ({
    title: 'It ends tomorrow',
    text: `Last game counted in ${plain(name)}: ${moment(endsAt)}.`,
  }),
  result: ({ challenge, winners, units, gain, games }) => ({
    title:
      winners.length > 1
        ? `GG ${winners.map(plain).join(' and ')}, it’s a tie`
        : winners[0]
          ? `GG ${plain(winners[0])}, 1st of ${units}`
          : 'It’s over',
    text:
      winners.length === 1 && gain !== null
        ? `${signed(gain)} LP in ${manyEn(games, 'game', 'games')}. ${plain(challenge)} is a wrap.`
        : `${plain(challenge)} is a wrap.`,
  }),
  death: ({ champion, player, isPlayed, left }) => ({
    title: `RIP ${champion}`,
    text: [
      isPlayed
        ? `${plain(player)} lost their game with this champion.`
        : `${plain(player)} lost with a champion outside their team.`,
      ...(left === null
        ? []
        : [
            left === 0
              ? 'No champions left alive.'
              : `${manyEn(left, 'champion', 'champions')} left alive.`,
          ]),
    ].join(' '),
  }),
  capture: (champion, player, run) => ({
    title: `${champion} switches sides`,
    text: `${plain(player)} captures one more champion in ${plain(run)}.`,
  }),
  linked: (champion, player) => ({
    title: `RIP ${champion}`,
    text: `Soul Link: ${plain(player)} loses this champion too, their partner lost the other half of the pair.`,
  }),
  over: ({ run, player, wins, captures, games, last }) => ({
    title: `GG ${plain(player)}, run over`,
    text: `${plain(run)} ends with ${manyEn(wins, 'win', 'wins')} and ${manyEn(captures, 'capture', 'captures')}, in ${manyEn(games, 'game', 'games')}.${last ? ` Last champion standing: ${last}.` : ''}`,
  }),
}

export const TEXTS: Record<Locale, typeof fr> = { fr, en }
