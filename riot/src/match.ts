import type { Match, Timeline } from './types'

/** La partie vue par un joueur : son résultat et qui il a tué ou aidé à tuer. */
export function readGame(match: Match, timeline: Timeline, puuid: string) {
  const { info } = match
  const me = info.participants.find((p) => p.puuid === puuid)
  if (!me) {
    throw new Error(`Joueur absent de la partie ${match.metadata.matchId}`)
  }
  const championOf = new Map(
    info.participants.map((p) => [p.participantId, p.championId]),
  )
  const victims = (
    isMine: (event: Timeline['info']['frames'][0]['events'][0]) => boolean,
  ) => [
    ...new Set(
      timeline.info.frames
        .flatMap((frame) => frame.events)
        .filter((event) => event.type === 'CHAMPION_KILL' && isMine(event))
        .flatMap((event) => championOf.get(event.victimId ?? 0) ?? []),
    ),
  ]
  const kills = victims((event) => event.killerId === me.participantId)
  const helped = victims((event) =>
    Boolean(event.assistingParticipantIds?.includes(me.participantId)),
  )
  return {
    championId: me.championId,
    win: me.win,
    remake: me.gameEndedInEarlySurrender,
    kills,
    // L'option s'appelle « tué ou assisté » : les kills comptent aussi.
    assists: [...new Set([...kills, ...helped])],
    score: { kills: me.kills, deaths: me.deaths, assists: me.assists },
    duration: info.gameDuration,
    endedAt: new Date(info.gameEndTimestamp),
  }
}
