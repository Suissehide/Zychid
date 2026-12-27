import type { Region } from '@zychid/riot/regions'

import type {
  Game,
  Ladder,
  Prisma,
  RiotAccount,
} from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { withFreshPuuid } from '../riot/accounts'
import { isReadable } from '../riot/cooldown'
import { dropOldNews, recordNews } from './news'
import { loadRacers } from './racers'
import type { Rank } from './ranking'
import { type RiotClients, readGameRank, SOURCES } from './sources'
import { settleTeams } from './teams'

const LONG_GAME_MS = 3 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

type OnError = (error: unknown) => void

/** Garde le rang lu dans l'historique ; celui de LoL, sur le compte aussi. */
export const saveRank = async (
  prisma: PrismaClient | Prisma.TransactionClient,
  accountId: string,
  game: Ladder,
  rank: Rank,
) => {
  await prisma.rankReading.create({
    data: { accountId, game, at: new Date(), ...rank },
  })
  if (game === 'lol') {
    await prisma.riotAccount.update({ where: { id: accountId }, data: rank })
  }
}

/** Rang à l'inscription. Si Riot ne répond pas, le dernier rang connu. */
export async function readFirstRank(
  prisma: PrismaClient,
  clients: RiotClients | undefined,
  game: Game,
  accounts: RiotAccount[],
) {
  for (const account of accounts) {
    const { tier, division, leaguePoints } = account
    const known =
      game === 'lol' && tier ? { tier, division, leaguePoints } : null
    const rank = clients
      ? await readGameRank(prisma, clients, game, account).catch(() => known)
      : known
    if (rank) {
      await saveRank(prisma, account.id, game, rank)
    }
  }
}

const readAccount = async (
  prisma: PrismaClient,
  clients: RiotClients,
  game: Game,
  accountId: string,
) => {
  const now = Date.now()
  const { challenges, rankReadings, ...account } =
    await prisma.riotAccount.findUniqueOrThrow({
      where: { id: accountId },
      include: {
        challenges: {
          where: {
            participant: {
              challenge: {
                game,
                closedAt: null,
                startsAt: { lte: new Date(now) },
              },
            },
          },
          include: { participant: { include: { challenge: true } } },
        },
        rankReadings: { where: { game }, orderBy: { at: 'desc' }, take: 1 },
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
  const { field, lastGame, readGames, readRank } = SOURCES[game]
  const riot = clients[game]
  const last = (await lastGame(prisma, accountId))?.endedAt.getTime() ?? 0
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
      const since = new Date(Math.max(from, last - LONG_GAME_MS))
      const { count, save } = await readGames(prisma, riot, {
        accountId,
        region,
        puuid,
        since,
      })
      const isDue =
        count > 0 ||
        lastReading < now - DAY_MS ||
        lastReading < Math.max(...marks)
      if (!isDue) {
        return
      }
      const rank = await readRank(riot, region, puuid)
      // Ensemble : une partie gardée sans son rang perdrait ses LP.
      await prisma.$transaction(async (tx) => {
        await save(tx)
        await saveRank(tx, accountId, game, rank)
      })
    },
    field,
  )
}

const reading = new Map<string, Promise<void>>()

const syncAccount = (
  prisma: PrismaClient,
  clients: RiotClients,
  game: Game,
  accountId: string,
) => {
  const key = `${game}:${accountId}`
  const work =
    reading.get(key) ??
    readAccount(prisma, clients, game, accountId).finally(() =>
      reading.delete(key),
    )
  reading.set(key, work)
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
  await settleTeams(prisma, id)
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

export async function syncChallenge(
  prisma: PrismaClient,
  clients: RiotClients,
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
  const { game } = challenge
  const keyOf = (accountId: string) => `${game}:${accountId}`
  const ids = challenge.participants.flatMap(({ accounts }) =>
    accounts.map(({ accountId }) => accountId),
  )
  // Un compte illisible n'empêche pas de lire les autres.
  for (const accountId of ids.filter((one) => !done.has(keyOf(one)))) {
    const isRead = await syncAccount(prisma, clients, game, accountId).then(
      () => true,
      (error) => {
        onError(error)
        return false
      },
    )
    done.set(keyOf(accountId), isRead)
  }
  const readFailed = ids.some((one) => !done.get(keyOf(one)))
  await prisma.challenge.updateMany({
    where: { id },
    data: { triedAt: now, readFailed, ...(readFailed ? {} : { readAt: now }) },
  })
  await recordNews(prisma, id, readFailed)
  // Après un jour d'essais, on ferme avec ce qu'on a.
  const late = now.getTime() - challenge.endsAt.getTime()
  if (late >= 0 && (!readFailed || late > DAY_MS)) {
    await close(prisma, id)
  }
}

/** À la demande d'un joueur, sauf si une lecture est trop récente. */
export async function refreshChallenge(
  prisma: PrismaClient,
  clients: RiotClients,
  id: string,
  onError: OnError,
) {
  const now = new Date()
  const { count } = await prisma.challenge.updateMany({
    where: {
      id,
      closedAt: null,
      startsAt: { lte: now },
      OR: isReadable(now),
    },
    data: { triedAt: now },
  })
  if (count > 0) {
    await syncChallenge(prisma, clients, id, onError)
  }
}

export async function syncOpenChallenges(
  prisma: PrismaClient,
  clients: RiotClients,
  onError: OnError,
) {
  const challenges = await prisma.challenge.findMany({
    where: { closedAt: null, startsAt: { lte: new Date() } },
    select: { id: true },
    orderBy: { triedAt: { sort: 'asc', nulls: 'first' } },
  })
  const done = new Map<string, boolean>()
  for (const { id } of challenges) {
    await syncChallenge(prisma, clients, id, onError, done)
  }
  await dropOldNews(prisma)
}
