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
  wins: number
  losses: number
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
  riotIdGameName?: string
  /** TOP, JUNGLE, MIDDLE, BOTTOM ou UTILITY ; vide hors de la Faille. */
  teamPosition?: string
  totalDamageDealtToChampions: number
  goldEarned: number
  /** Zéro pour un emplacement vide ; le septième, la relique, n'est pas gardé. */
  item0: number
  item1: number
  item2: number
  item3: number
  item4: number
  item5: number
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

/** D'après la documentation de tft-match-v1, lue le 26 décembre 2026. */
export interface TftMatch {
  metadata: { match_id: string }
  info: {
    queue_id: number
    gameCreation?: number
    game_datetime: number
    /** En secondes. */
    game_length: number
    endOfGameResult?: string
    tft_set_number: number
    participants: {
      puuid: string
      placement: number
      level: number
      /** En secondes. */
      time_eliminated: number
      /** `tier_current` vaut 0 quand le trait n'est pas actif. */
      traits: {
        name: string
        num_units: number
        style: number
        tier_current: number
      }[]
      /** `tier` : le nombre d'étoiles. */
      units: {
        character_id: string
        tier: number
        rarity: number
        itemNames?: string[]
      }[]
    }[]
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
