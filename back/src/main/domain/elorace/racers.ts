import { isTop4, type TftTrait, type TftUnit } from '@zychid/riot/tft'

import type { Challenge, Participant, Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import type { Played, Reading } from './ranking'

export interface LolPlayed extends Played {
  championId: number
  kills: number
  deaths: number
  assists: number
  cs: number
  vision: number
  teamId: number
}

export interface TftPlayed extends Played {
  placement: number
  set: number
  level: number
  traits: TftTrait[]
  units: TftUnit[]
}

export interface RacerAccount<G extends Played = Played> {
  id: string
  gameName: string
  tagLine: string
  region: string
  readings: Reading[]
  games: G[]
}

const inMs = <T extends { startedAt: Date; endedAt: Date }>(game: T) => ({
  ...game,
  startedAt: game.startedAt.getTime(),
  endedAt: game.endedAt.getTime(),
})

type FullChallenge = Challenge & { participants: Participant[] }

/** Les parties comptables de chaque compte, dans l'ordre. */
const readers = {
  lol: async (prisma: PrismaClient, where: Prisma.RankedGameWhereInput) =>
    (
      await prisma.rankedGame.findMany({ where, orderBy: { endedAt: 'asc' } })
    ).map(inMs),
  tft: async (prisma: PrismaClient, where: Prisma.TftGameWhereInput) =>
    (await prisma.tftGame.findMany({ where, orderBy: { endedAt: 'asc' } })).map(
      (game) => ({
        ...inMs(game),
        win: isTop4(game),
        traits: game.traits as unknown as TftTrait[],
        units: game.units as unknown as TftUnit[],
      }),
    ),
}

/** Comptes, parties et rangs de chaque joueur : la copie d'un défi fermé, sinon la base. */
async function load<G extends Played>(
  prisma: PrismaClient,
  { id: challengeId, game, startsAt, endsAt, participants }: FullChallenge,
  readGames: (
    prisma: PrismaClient,
    where: {
      accountId: { in: string[] }
      startedAt: { gte: Date }
      endedAt: { lte: Date }
    },
  ) => Promise<(G & { accountId: string })[]>,
) {
  const live = participants.filter(({ record }) => !record)
  const joined = Math.min(...live.map(({ joinedAt }) => joinedAt.getTime()))
  const entries = live.length
    ? await prisma.challengeAccount.findMany({
        where: { challengeId },
        include: {
          account: {
            include: {
              rankReadings: {
                where: { game, at: { gte: new Date(joined) } },
                orderBy: { at: 'asc' },
              },
            },
          },
        },
      })
    : []
  const games = await readGames(prisma, {
    accountId: { in: entries.map(({ accountId }) => accountId) },
    startedAt: { gte: startsAt },
    endedAt: { lte: endsAt },
  })
  return participants.map(({ userId, joinedAt, record }) => ({
    id: userId,
    joinedAt: joinedAt.getTime(),
    accounts:
      (record as unknown as RacerAccount<G>[] | null) ??
      entries
        .filter((entry) => entry.userId === userId)
        .map(
          ({ account }): RacerAccount<G> => ({
            id: account.id,
            gameName: account.gameName,
            tagLine: account.tagLine,
            region: account.region,
            readings: account.rankReadings.map(
              ({ accountId: _, game: __, at, ...rank }) => ({
                ...rank,
                at: at.getTime(),
              }),
            ),
            games: games.filter(({ accountId }) => accountId === account.id),
          }),
        ),
  }))
}

export const loadLolRacers = (prisma: PrismaClient, challenge: FullChallenge) =>
  load<LolPlayed>(prisma, challenge, readers.lol)

export const loadTftRacers = (prisma: PrismaClient, challenge: FullChallenge) =>
  load<TftPlayed>(prisma, challenge, readers.tft)

export const loadRacers = (prisma: PrismaClient, challenge: FullChallenge) =>
  challenge.game === 'tft'
    ? loadTftRacers(prisma, challenge)
    : loadLolRacers(prisma, challenge)
