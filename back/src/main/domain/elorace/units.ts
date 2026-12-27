import type { Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { loadRacers } from './racers'
import {
  type Played,
  type Racer,
  type Rank,
  rankOf,
  standings,
  teamStandings,
} from './ranking'
import { type challengeInclude, mostOf, rulesOf } from './views'

type FullChallenge = Prisma.ChallengeGetPayload<{
  include: ReturnType<typeof challengeInclude>
}>

/** Ce qui se classe dans un défi : un joueur, ou une équipe entière. */
export interface Unit {
  id: string
  isTeam: boolean
  name: string
  userIds: string[]
  place: number | null
  /** Ce qui les départage : points du rang, ou LP gagnés. */
  value: number | null
  rank: Rank | null
  gain: number | null
  games: number
  championId: number | null
}

const championOf = (games: Played[]) =>
  mostOf(
    games.flatMap((game) =>
      'championId' in game ? [game.championId as number] : [],
    ),
  )?.[0] ?? null

/** Le classement du moment, sans plusieurs comptes d'un même joueur : le mieux placé compte. */
export async function loadUnits(
  prisma: PrismaClient,
  challenge: FullChallenge,
): Promise<Unit[]> {
  const racers: Racer[] = await loadRacers(prisma, challenge)
  const rules = rulesOf(challenge)
  const isFinal = challenge.rankBy === 'final'
  const now = Date.now()
  if (challenge.teamSize !== null) {
    const teams = challenge.teams.map(({ id }) => ({
      id,
      memberIds: challenge.participants
        .filter(({ teamId }) => teamId === id)
        .map(({ userId }) => userId),
    }))
    return teamStandings(rules, racers, teams, now).map((row) => ({
      id: row.id,
      isTeam: true,
      name: challenge.teams.find(({ id }) => id === row.id)?.name ?? '',
      userIds: teams.find(({ id }) => id === row.id)?.memberIds ?? [],
      place: row.place,
      value: isFinal ? row.points : row.total,
      rank: row.points === null ? null : rankOf(row.points),
      gain: row.total,
      games: row.wins + row.losses,
      championId: null,
    }))
  }
  const seen = new Set<string>()
  return standings(rules, racers, now).flatMap((row) => {
    if (seen.has(row.userId)) {
      return []
    }
    seen.add(row.userId)
    const user = challenge.participants.find((one) => one.userId === row.userId)
    return [
      {
        id: row.userId,
        isTeam: false,
        name: user?.user.displayName ?? '',
        userIds: [row.userId],
        place: row.place,
        value: isFinal ? row.points : row.gain,
        rank: row.rank,
        gain: row.gain,
        games: row.games.length,
        championId: championOf(row.games),
      },
    ]
  })
}
