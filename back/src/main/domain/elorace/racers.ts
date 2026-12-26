import type { Challenge, Participant } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import type { Played, Reading } from './ranking'

export interface RacerAccount {
  id: string
  gameName: string
  tagLine: string
  region: string
  readings: Reading[]
  games: Played[]
}

/** Comptes, parties et rangs de chaque joueur : la copie d'un défi fermé, sinon la base. */
export async function loadRacers(
  prisma: PrismaClient,
  challenge: Challenge & { participants: Participant[] },
) {
  const { id: challengeId, startsAt, endsAt, participants } = challenge
  const live = participants.filter(({ record }) => !record)
  const joined = Math.min(...live.map(({ joinedAt }) => joinedAt.getTime()))
  const entries = live.length
    ? await prisma.challengeAccount.findMany({
        where: { challengeId },
        include: {
          account: {
            include: {
              rankedGames: {
                where: {
                  startedAt: { gte: startsAt },
                  endedAt: { lte: endsAt },
                },
                orderBy: { endedAt: 'asc' },
              },
              rankReadings: {
                where: { at: { gte: new Date(joined) } },
                orderBy: { at: 'asc' },
              },
            },
          },
        },
      })
    : []
  return participants.map(({ userId, joinedAt, record }) => ({
    id: userId,
    joinedAt: joinedAt.getTime(),
    accounts:
      (record as unknown as RacerAccount[] | null) ??
      entries
        .filter((entry) => entry.userId === userId)
        .map(
          ({ account }): RacerAccount => ({
            id: account.id,
            gameName: account.gameName,
            tagLine: account.tagLine,
            region: account.region,
            readings: account.rankReadings.map(
              ({ accountId: _, at, ...rank }) => ({
                ...rank,
                at: at.getTime(),
              }),
            ),
            games: account.rankedGames.map(({ accountId: _, ...game }) => ({
              ...game,
              startedAt: game.startedAt.getTime(),
              endedAt: game.endedAt.getTime(),
            })),
          }),
        ),
  }))
}
