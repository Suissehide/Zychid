import type { RiotClient } from '@zychid/riot/client'
import { readResult } from '@zychid/riot/match'
import type { Region } from '@zychid/riot/regions'

import type { Prisma, RiotAccount } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { readRank, withFreshPuuid } from '../riot/accounts'
import { loadRacers } from './racers'

const SOLO_QUEUE = 420
const REFRESH_MS = 60_000
const LONG_GAME_MS = 3 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

type OnError = (error: unknown) => void

/** Garde le rang lu, dans l'historique et sur le compte. */
const saveRank = (
  prisma: PrismaClient | Prisma.TransactionClient,
  accountId: string,
  rank: Awaited<ReturnType<typeof readRank>>,
) =>
  Promise.all([
    prisma.rankReading.create({ data: { accountId, at: new Date(), ...rank } }),
    prisma.riotAccount.update({ where: { id: accountId }, data: rank }),
  ])

/** Rang à l'inscription. Si Riot ne répond pas, le dernier rang connu. */
export async function readFirstRank(
  prisma: PrismaClient,
  riot: RiotClient | undefined,
  accounts: RiotAccount[],
) {
  for (const account of accounts) {
    const { tier, division, leaguePoints, region } = account
    const known = tier ? { tier, division, leaguePoints } : null
    const rank = riot
      ? await withFreshPuuid(
          prisma,
          riot,
          account,
          (puuid) => readRank(riot, region as Region, puuid),
          'puuidElorace',
        ).catch(() => known)
      : known
    if (rank) {
      await saveRank(prisma, account.id, rank)
    }
  }
}

const readAccount = async (
  prisma: PrismaClient,
  riot: RiotClient,
  accountId: string,
) => {
  const now = Date.now()
  const { challenges, rankedGames, rankReadings, ...account } =
    await prisma.riotAccount.findUniqueOrThrow({
      where: { id: accountId },
      include: {
        challenges: {
          where: {
            participant: {
              challenge: { closedAt: null, startsAt: { lte: new Date(now) } },
            },
          },
          include: { participant: { include: { challenge: true } } },
        },
        rankedGames: { orderBy: { endedAt: 'desc' }, take: 1 },
        rankReadings: { orderBy: { at: 'desc' }, take: 1 },
      },
    })
  if (challenges.length === 0) {
    return
  }
  // Un compte engagé dans plusieurs défis n'est lu qu'une fois, depuis le premier.
  const from = Math.min(
    ...challenges.map(({ participant }) =>
      Math.max(
        participant.joinedAt.getTime(),
        participant.challenge.startsAt.getTime(),
      ),
    ),
  )
  const lastGame = rankedGames[0]?.endedAt.getTime() ?? 0
  const lastReading = rankReadings[0]?.at.getTime() ?? 0
  const marks = challenges
    .flatMap(({ participant: { challenge } }) => [
      challenge.startsAt.getTime(),
      challenge.endsAt.getTime(),
    ])
    .filter((mark) => mark <= now)
  const region = account.region as Region

  await withFreshPuuid(
    prisma,
    riot,
    account,
    async (puuid) => {
      const since = new Date(Math.max(from, lastGame - LONG_GAME_MS))
      const ids = await riot.matchIds(region, puuid, SOLO_QUEUE, since)
      const known = await prisma.rankedGame.findMany({
        where: { accountId, matchId: { in: ids } },
        select: { matchId: true },
      })
      const fresh = ids.filter(
        (id) => !known.some(({ matchId }) => matchId === id),
      )
      const games: Prisma.RankedGameCreateManyInput[] = []
      for (const matchId of fresh) {
        const match = await riot.match(region, matchId)
        games.push({ accountId, matchId, ...readResult(match, puuid) })
      }
      const isDue =
        games.length > 0 ||
        lastReading < now - DAY_MS ||
        lastReading < Math.max(...marks)
      if (!isDue) {
        return
      }
      const rank = await readRank(riot, region, puuid)
      // Ensemble : une partie gardée sans son rang perdrait ses LP.
      await prisma.$transaction(async (tx) => {
        await tx.rankedGame.createMany({ data: games, skipDuplicates: true })
        await saveRank(tx, accountId, rank)
      })
    },
    'puuidElorace',
  )
}

const reading = new Map<string, Promise<void>>()

const syncAccount = (
  prisma: PrismaClient,
  riot: RiotClient,
  accountId: string,
) => {
  const work =
    reading.get(accountId) ??
    readAccount(prisma, riot, accountId).finally(() =>
      reading.delete(accountId),
    )
  reading.set(accountId, work)
  return work
}

/** Copie tout ce que lit le classement : il ne bougera plus. */
const close = async (prisma: PrismaClient, id: string) => {
  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: { participants: true },
  })
  if (!challenge) {
    return
  }
  const racers = await loadRacers(prisma, challenge)
  await prisma.$transaction([
    ...racers.map((racer) =>
      prisma.participant.updateMany({
        where: { challengeId: id, userId: racer.id },
        data: { record: racer.accounts as unknown as Prisma.InputJsonValue },
      }),
    ),
    prisma.challenge.updateMany({
      where: { id },
      data: { closedAt: new Date() },
    }),
  ])
}

async function syncChallenge(
  prisma: PrismaClient,
  riot: RiotClient,
  id: string,
  onError: OnError,
  /** Comptes déjà lus pendant ce passage. */
  done = new Map<string, boolean>(),
) {
  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: { participants: { include: { accounts: true } } },
  })
  if (!challenge || challenge.closedAt || challenge.startsAt > new Date()) {
    return
  }
  const now = new Date()
  const ids = challenge.participants.flatMap(({ accounts }) =>
    accounts.map(({ accountId }) => accountId),
  )
  // Un compte illisible n'empêche pas de lire les autres.
  for (const accountId of ids.filter((one) => !done.has(one))) {
    const isRead = await syncAccount(prisma, riot, accountId).then(
      () => true,
      (error) => {
        onError(error)
        return false
      },
    )
    done.set(accountId, isRead)
  }
  const readFailed = ids.some((one) => !done.get(one))
  await prisma.challenge.updateMany({
    where: { id },
    data: { triedAt: now, readFailed, ...(readFailed ? {} : { readAt: now }) },
  })
  // Après un jour d'essais, on ferme avec ce qu'on a.
  const late = now.getTime() - challenge.endsAt.getTime()
  if (late >= 0 && (!readFailed || late > DAY_MS)) {
    await close(prisma, id)
  }
}

/** À la demande d'un joueur, une fois par minute au plus. */
export async function refreshChallenge(
  prisma: PrismaClient,
  riot: RiotClient,
  challenge: { id: string; triedAt: Date | null },
  onError: OnError,
) {
  const last = challenge.triedAt?.getTime() ?? 0
  if (Date.now() - last >= REFRESH_MS) {
    await syncChallenge(prisma, riot, challenge.id, onError)
  }
}

export async function syncOpenChallenges(
  prisma: PrismaClient,
  riot: RiotClient,
  onError: OnError,
) {
  const challenges = await prisma.challenge.findMany({
    where: { closedAt: null, startsAt: { lte: new Date() } },
    select: { id: true },
    orderBy: { triedAt: { sort: 'asc', nulls: 'first' } },
  })
  const done = new Map<string, boolean>()
  for (const { id } of challenges) {
    await syncChallenge(prisma, riot, id, onError, done)
  }
}
