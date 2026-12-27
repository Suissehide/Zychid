import type { Match, Timeline } from './types'

const playerOf = ({ info, metadata }: Match, puuid: string) => {
  const me = info.participants.find((p) => p.puuid === puuid)
  if (!me) {
    throw new Error(`Joueur absent de la partie ${metadata.matchId}`)
  }
  return me
}

/** Le résultat seul, sans le déroulé de la partie. */
export function readResult(match: Match, puuid: string) {
  const me = playerOf(match, puuid)
  return {
    championId: me.championId,
    win: me.win,
    remake: me.gameEndedInEarlySurrender,
    kills: me.kills,
    deaths: me.deaths,
    assists: me.assists,
    cs: me.totalMinionsKilled + me.neutralMinionsKilled,
    vision: me.visionScore,
    teamId: me.teamId,
    duration: match.info.gameDuration,
    startedAt: new Date(match.info.gameStartTimestamp),
    endedAt: new Date(match.info.gameEndTimestamp),
  }
}

export const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'] as const
export type Role = (typeof ROLES)[number]

/** Un des joueurs d'une partie, tel que le profil le montre. */
export interface LolPlayer {
  puuid: string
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
  /** Six emplacements, zéro pour un vide. */
  items: number[]
}

/** La partie entière, avec tous ses joueurs. */
export const readMatch = ({ info }: Match) => ({
  queue: info.queueId,
  remake: info.participants.some((p) => p.gameEndedInEarlySurrender),
  duration: info.gameDuration,
  startedAt: new Date(info.gameStartTimestamp),
  endedAt: new Date(info.gameEndTimestamp),
  players: info.participants.map(
    (p): LolPlayer => ({
      puuid: p.puuid,
      name: p.riotIdGameName ?? '',
      championId: p.championId,
      teamId: p.teamId,
      role: ROLES.find((role) => role === p.teamPosition) ?? null,
      win: p.win,
      kills: p.kills,
      deaths: p.deaths,
      assists: p.assists,
      cs: p.totalMinionsKilled + p.neutralMinionsKilled,
      vision: p.visionScore,
      damage: p.totalDamageDealtToChampions,
      gold: p.goldEarned,
      items: [p.item0, p.item1, p.item2, p.item3, p.item4, p.item5],
    }),
  ),
})

/** La partie vue par un joueur : son résultat et qui il a tué ou aidé à tuer. */
export function readGame(match: Match, timeline: Timeline, puuid: string) {
  const { info } = match
  const me = playerOf(match, puuid)
  const championOf = new Map(
    info.participants.map((p) => [p.participantId, p.championId]),
  )
  const deaths = timeline.info.frames
    .flatMap((frame) => frame.events)
    .filter((event) => event.type === 'CHAMPION_KILL')
  const victims = (
    isMine: (event: Timeline['info']['frames'][0]['events'][0]) => boolean,
  ) =>
    deaths
      .filter(isMine)
      .flatMap((event) => championOf.get(event.victimId ?? 0) ?? [])
  const kills = victims((event) => event.killerId === me.participantId)
  const helped = victims((event) =>
    Boolean(event.assistingParticipantIds?.includes(me.participantId)),
  )
  return {
    championId: me.championId,
    win: me.win,
    remake: me.gameEndedInEarlySurrender,
    /** Un même champion y revient à chaque kill. */
    kills,
    // L'option s'appelle « tué ou assisté » : les kills comptent aussi.
    assists: [...new Set([...kills, ...helped])],
    killedBy: deaths
      .filter((event) => event.victimId === me.participantId)
      .flatMap((event) => championOf.get(event.killerId ?? 0) ?? []),
    score: { kills: me.kills, deaths: me.deaths, assists: me.assists },
    cs: me.totalMinionsKilled + me.neutralMinionsKilled,
    startedAt: info.gameStartTimestamp,
    duration: info.gameDuration,
    endedAt: new Date(info.gameEndTimestamp),
  }
}
