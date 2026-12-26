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
