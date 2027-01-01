import { PAGE, type RiotClient, RiotError } from '@zychid/riot/client'
import type { Match, TftMatch, Timeline } from '@zychid/riot/types'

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
  /** Coéquipiers, par leur pseudo ; avec eux, la partie compte dix joueurs. */
  mates?: string[]
}

/** Une partie TFT : la place de chaque joueur connu, et de quoi composer sa table. */
export interface TftPlay {
  queue?: number
  set?: number
  players: { riotId: string; placement: number; trait?: string }[]
}

interface FakeAccount {
  icon: number
  rank: FakeRank | null
  flexRank: FakeRank | null
  isDown: boolean
  games: { match: Match; timeline: Timeline }[]
  tftRank: FakeRank | null
  tftGames: TftMatch[]
}

const ME = 1
const ENEMIES = 6
const START_ICON = 1
const MATE_CHAMPIONS = [57, 103, 222, 89]

/** Le puuid n'est que le Riot ID ; Riot en donne un autre à chaque clé d'API. */
const nameOf = (puuid: string) => puuid.replace(/^(elorace|tft):/, '')

const leaguesOf = (
  queueType: string,
  rank: FakeRank | null,
  [wins, losses]: [number, number],
) =>
  rank
    ? [
        {
          queueType,
          tier: rank.tier,
          rank: rank.division,
          leaguePoints: rank.leaguePoints,
          wins,
          losses,
        },
      ]
    : []

const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']

/** Un Riot en mémoire, piloté par les tests. Un pseudo qui commence par « Inconnu » n'existe pas. */
export function createFakeRiot() {
  const accounts = new Map<string, FakeAccount>()
  const get = (riotId: string) => {
    const key = riotId.toLowerCase()
    const found = accounts.get(key) ?? {
      icon: START_ICON,
      rank: null,
      flexRank: null,
      isDown: false,
      games: [],
      tftRank: null,
      tftGames: [],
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
  const tftGameOf = (id: string) => {
    const game = [...accounts.values()]
      .flatMap(({ tftGames }) => tftGames)
      .find(({ metadata }) => metadata.match_id === id)
    if (!game) {
      throw new RiotError(404)
    }
    return game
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
  const clientFor = (prefix: '' | 'elorace:' | 'tft:'): RiotClient => {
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
          const { rank, flexRank, games } = reach(puuid)
          const record = (queue: number): [number, number] => {
            const played = games
              .map(({ match }) => match.info)
              .filter(({ queueId }) => queueId === queue)
            const wins = played.filter(
              ({ participants }) => participants[0]?.win,
            ).length
            return [wins, played.length - wins]
          }
          return [
            ...leaguesOf('RANKED_SOLO_5x5', rank, record(420)),
            ...leaguesOf('RANKED_FLEX_SR', flexRank, record(440)),
          ]
        }),
      allMatchIds: (_, puuid, _since, start) =>
        answer(() =>
          reach(puuid)
            .games.map(({ match }) => match.metadata.matchId)
            .reverse()
            .slice(start, start + PAGE),
        ),
      matchIds: (_, puuid, queue) =>
        answer(() =>
          reach(puuid)
            .games.filter(({ match }) => match.info.queueId === queue)
            .map(({ match }) => match.metadata.matchId),
        ),
      match: (_, id) => answer(() => seen(gameOf(id).match)),
      timeline: (_, id) => answer(() => gameOf(id).timeline),
      tftLeagues: (_, puuid) =>
        answer(() => {
          const { tftRank, tftGames } = reach(puuid)
          return leaguesOf('RANKED_TFT', tftRank, [0, tftGames.length])
        }),
      tftMatchIds: (_, puuid) =>
        answer(() =>
          reach(puuid).tftGames.map(({ metadata }) => metadata.match_id),
        ),
      tftMatch: (_, id) =>
        answer(() => {
          const { metadata, info } = tftGameOf(id)
          return {
            metadata,
            info: {
              ...info,
              participants: info.participants.map((one) => ({
                ...one,
                puuid: `${prefix}${one.puuid}`,
              })),
            },
          }
        }),
    }
  }

  let count = 0
  let last = 0
  /** Deux parties demandées dans la même milliseconde ne finissent pas ensemble. */
  const tick = () => {
    last = Math.max(Date.now(), last + 1)
    return last
  }
  const play = (riotId: string, game: Play) => {
    const {
      kills = [],
      assists = [],
      deaths = game.win ? 1 : 6,
      mates = [],
    } = game
    const victims = [...new Set([...kills, ...assists])]
    const idOf = (championId: number) => ENEMIES + victims.indexOf(championId)
    const mine = {
      win: game.win,
      kills: kills.length,
      deaths,
      assists: assists.length,
      teamId: 100,
      totalDamageDealtToChampions: 21_300,
    }
    const theirs = {
      win: !game.win,
      kills: deaths,
      deaths: kills.length,
      assists: 0,
      teamId: 200,
      totalDamageDealtToChampions: 14_200,
    }
    const player = (
      participantId: number,
      puuid: string,
      championId: number,
      isMine: boolean,
    ) => ({
      participantId,
      puuid,
      championId,
      ...(isMine ? mine : theirs),
      totalMinionsKilled: 180,
      neutralMinionsKilled: 12,
      visionScore: 20,
      gameEndedInEarlySurrender: Boolean(game.remake),
      riotIdGameName: isMine
        ? puuid.split('#')[0]
        : `Adversaire ${participantId}`,
      teamPosition: ROLES[participantId - (isMine ? ME : ENEMIES)],
      goldEarned: 11_400,
      item0: 3078,
      item1: 3047,
      item2: 0,
      item3: 0,
      item4: 0,
      item5: 0,
    })
    const now = tick()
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
            ...mates.map((name, index) =>
              player(ME + 1 + index, name, MATE_CHAMPIONS[index] ?? 1, true),
            ),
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

  const playTft = ({ queue = 1100, set = 19, players }: TftPlay) => {
    count += 1
    const now = tick()
    const match: TftMatch = {
      metadata: { match_id: `EUW1_${count}` },
      info: {
        queue_id: queue,
        gameCreation: now - 2,
        game_datetime: now - 1,
        game_length: 0,
        tft_set_number: set,
        participants: players.map(({ riotId, placement, trait }) => ({
          puuid: riotId.toLowerCase(),
          placement,
          level: 8,
          time_eliminated: 2100,
          traits: [
            { name: 'TFT19_Duelist', num_units: 2, style: 1, tier_current: 1 },
            {
              name: trait ?? 'TFT19_Bastion',
              num_units: 6,
              style: 3,
              tier_current: 2,
            },
            { name: 'TFT19_Arcanist', num_units: 1, style: 0, tier_current: 0 },
          ],
          units: [
            {
              character_id: 'TFT19_Lux',
              tier: 2,
              rarity: 2,
              itemNames: ['a'],
            },
            {
              character_id: 'TFT19_Garen',
              tier: 3,
              rarity: 1,
              itemNames: ['a', 'b', 'c'],
            },
            { character_id: 'TFT19_Ahri', tier: 1, rarity: 4 },
          ],
        })),
      },
    }
    for (const { riotId } of players) {
      get(riotId).tftGames.push(match)
    }
    return match.metadata.match_id
  }

  const elorace = clientFor('elorace:')
  return {
    get,
    play,
    playTft,
    nuzlol: clientFor(''),
    elorace: { lol: elorace, tft: clientFor('tft:') },
  }
}
