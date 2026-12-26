/** Seulement les champs utilisés, vérifiés sur de vraies réponses le 25 décembre 2026. */
export interface Account {
  puuid: string
  gameName: string
  tagLine: string
}

export interface Summoner {
  puuid: string
  profileIconId: number
}

export interface LeagueEntry {
  queueType: string
  tier: string
  rank: string
  leaguePoints: number
}

export interface Participant {
  participantId: number
  puuid: string
  championId: number
  win: boolean
  kills: number
  deaths: number
  assists: number
  totalMinionsKilled: number
  neutralMinionsKilled: number
  visionScore: number
  /** 100 ou 200. */
  teamId: number
  gameEndedInEarlySurrender: boolean
}

export interface Match {
  metadata: { matchId: string }
  info: {
    queueId: number
    gameStartTimestamp: number
    gameEndTimestamp: number
    /** En secondes. */
    gameDuration: number
    participants: Participant[]
  }
}

export interface Timeline {
  info: {
    frames: {
      events: {
        type: string
        killerId?: number
        victimId?: number
        assistingParticipantIds?: number[]
      }[]
    }[]
  }
}
