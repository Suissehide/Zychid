import { type RiotClient, RiotError } from '@zychid/riot/client'
import type { Match, Timeline } from '@zychid/riot/types'

export interface FakeRank {
  tier: string
  division: string
  leaguePoints: number
}

export interface Play {
  queue?: number
  championId: number
  win: boolean
  remake?: boolean
  /** Champions adverses tués, une fois par kill. */
  kills?: number[]
  assists?: number[]
  deaths?: number
}

interface FakeAccount {
  icon: number
  rank: FakeRank | null
  isDown: boolean
  games: { match: Match; timeline: Timeline }[]
}

const ME = 1
const ENEMIES = 6
const START_ICON = 1

/** Le puuid n'est que le Riot ID ; Riot en donne un autre à chaque clé d'API. */
const nameOf = (puuid: string) => puuid.replace(/^elorace:/, '')

/** Un Riot en mémoire, piloté par les tests. Un pseudo qui commence par « Inconnu » n'existe pas. */
export function createFakeRiot() {
  const accounts = new Map<string, FakeAccount>()
  const get = (riotId: string) => {
    const key = riotId.toLowerCase()
    const found = accounts.get(key) ?? {
      icon: START_ICON,
      rank: null,
      isDown: false,
      games: [],
    }
    accounts.set(key, found)
    return found
  }
  const reach = (puuid: string) => {
    const account = get(nameOf(puuid))
    if (account.isDown) {
      throw new RiotError(503)
    }
    return account
  }
  const gameOf = (id: string) => {
    const game = [...accounts.values()]
      .flatMap(({ games }) => games)
      .find(({ match }) => match.metadata.matchId === id)
    if (!game) {
      throw new RiotError(404)
    }
    return game
  }

  /** Vu par une clé d'API : même jeu, puuid différents. */
  const clientFor = (prefix: '' | 'elorace:'): RiotClient => {
    const seen = (match: Match): Match => ({
      ...match,
      info: {
        ...match.info,
        participants: match.info.participants.map((one) => ({
          ...one,
          puuid: `${prefix}${one.puuid}`,
        })),
      },
    })
    const answer = <T>(read: () => T) => Promise.resolve().then(read)
    return {
      account: (_, gameName, tagLine) =>
        answer(() => {
          const puuid = `${gameName}#${tagLine}`
          reach(puuid)
          if (gameName.startsWith('Inconnu')) {
            throw new RiotError(404)
          }
          return { puuid: `${prefix}${puuid.toLowerCase()}`, gameName, tagLine }
        }),
      summoner: (_, puuid) =>
        answer(() => ({ puuid, profileIconId: reach(puuid).icon })),
      leagues: (_, puuid) =>
        answer(() => {
          const { rank } = reach(puuid)
          return rank
            ? [
                {
                  queueType: 'RANKED_SOLO_5x5',
                  tier: rank.tier,
                  rank: rank.division,
                  leaguePoints: rank.leaguePoints,
                },
              ]
            : []
        }),
      matchIds: (_, puuid, queue) =>
        answer(() =>
          reach(puuid)
            .games.filter(({ match }) => match.info.queueId === queue)
            .map(({ match }) => match.metadata.matchId),
        ),
      match: (_, id) => answer(() => seen(gameOf(id).match)),
      timeline: (_, id) => answer(() => gameOf(id).timeline),
    }
  }

  let count = 0
  const play = (riotId: string, game: Play) => {
    const { kills = [], assists = [], deaths = game.win ? 1 : 6 } = game
    const victims = [...new Set([...kills, ...assists])]
    const idOf = (championId: number) => ENEMIES + victims.indexOf(championId)
    const player = (
      participantId: number,
      puuid: string,
      championId: number,
      isMine: boolean,
    ) => ({
      participantId,
      puuid,
      championId,
      win: isMine === game.win,
      kills: isMine ? kills.length : deaths,
      deaths: isMine ? deaths : kills.length,
      assists: isMine ? assists.length : 0,
      totalMinionsKilled: 180,
      neutralMinionsKilled: 12,
      visionScore: 20,
      teamId: isMine ? 100 : 200,
      gameEndedInEarlySurrender: Boolean(game.remake),
    })
    const now = Date.now()
    count += 1
    const matchId = `EUW1_${count}`
    get(riotId).games.push({
      match: {
        metadata: { matchId },
        info: {
          queueId: game.queue ?? 420,
          // Vient de finir : tout ce que le test a fait avant la précède.
          gameStartTimestamp: now - 2,
          gameEndTimestamp: now - 1,
          gameDuration: 1800,
          participants: [
            player(ME, riotId.toLowerCase(), game.championId, true),
            ...victims.map((championId) =>
              player(idOf(championId), 'adversaire', championId, false),
            ),
          ],
        },
      },
      timeline: {
        info: {
          frames: [
            {
              events: [
                ...kills.map((championId) => ({
                  type: 'CHAMPION_KILL',
                  killerId: ME,
                  victimId: idOf(championId),
                })),
                ...assists.map((championId) => ({
                  type: 'CHAMPION_KILL',
                  killerId: ME + 1,
                  victimId: idOf(championId),
                  assistingParticipantIds: [ME],
                })),
              ],
            },
          ],
        },
      },
    })
    return matchId
  }

  return { get, play, nuzlol: clientFor(''), elorace: clientFor('elorace:') }
}
