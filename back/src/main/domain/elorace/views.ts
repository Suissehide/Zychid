import type { Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { loadRacers } from './racers'
import { gains, type Played, withMoves } from './ranking'

const player = { select: { id: true, displayName: true, avatarUrl: true } }

export const challengeInclude = (viewerId = '') =>
  ({
    owner: player,
    participants: { include: { user: player }, orderBy: { joinedAt: 'asc' } },
    favourites: { where: { userId: viewerId } },
  }) satisfies Prisma.ChallengeInclude

type FullChallenge = Prisma.ChallengeGetPayload<{
  include: ReturnType<typeof challengeInclude>
}>

const mostPlayed = (games: Played[]) => {
  const count = new Map<number, number>()
  for (const { championId } of games) {
    count.set(championId, (count.get(championId) ?? 0) + 1)
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

/** Une ligne par compte dans l'ordre du classement, avec leurs parties comptées et leur courbe. */
async function playersOf(prisma: PrismaClient, challenge: FullChallenge) {
  const racers = await loadRacers(prisma, challenge)
  const rules = {
    startsAt: challenge.startsAt.getTime(),
    endsAt: challenge.endsAt.getTime(),
    maxGames: challenge.maxGames,
    rankBy: challenge.rankBy,
  }
  return withMoves(rules, racers, Date.now()).map((row) => {
    const accounts = racers.find(({ id }) => id === row.userId)?.accounts ?? []
    const account = accounts.find(({ id }) => id === row.id)
    const lp = gains(account?.readings ?? [], account?.games ?? [])
    const user = challenge.participants.find((one) => one.userId === row.userId)
    return {
      ...row,
      displayName: user?.user.displayName ?? '',
      avatarUrl: user?.user.avatarUrl ?? null,
      champion: mostPlayed(row.games),
      account: account
        ? {
            gameName: account.gameName,
            tagLine: account.tagLine,
            region: account.region,
          }
        : null,
      // De quoi distinguer les lignes d'un joueur qui engage plusieurs comptes.
      alias:
        account && accounts.length > 1
          ? `${account.gameName}#${account.tagLine}`
          : null,
      games: row.games.map((game) => ({
        ...game,
        lp: lp.get(game.matchId) ?? null,
      })),
    }
  })
}

const headOf = (challenge: FullChallenge, viewerId: string | undefined) => ({
  id: challenge.id,
  name: challenge.name,
  startsAt: challenge.startsAt.toISOString(),
  endsAt: challenge.endsAt.toISOString(),
  maxGames: challenge.maxGames,
  rankBy: challenge.rankBy,
  isPublic: challenge.isPublic,
  isClosed: Boolean(challenge.closedAt),
  owner: challenge.owner,
  isOwner: challenge.ownerId === viewerId,
  isIn: challenge.participants.some(({ userId }) => userId === viewerId),
  isFavourite: challenge.favourites.length > 0,
})

/** Résumé pour les listes : sans les parties ni les courbes. */
export async function toChallengeCard(
  prisma: PrismaClient,
  challenge: FullChallenge,
  viewerId: string,
) {
  const players = await playersOf(prisma, challenge)
  return {
    ...headOf(challenge, viewerId),
    players: players.map(({ games, curve: _, ...row }) => ({
      ...row,
      played: games.length,
    })),
  }
}

export async function toChallengePage(
  prisma: PrismaClient,
  challenge: FullChallenge,
  viewerId: string | undefined,
) {
  const head = headOf(challenge, viewerId)
  return {
    ...head,
    readAt: challenge.readAt?.toISOString() ?? null,
    readFailed: challenge.readFailed,
    invite:
      (head.isIn || head.isOwner) && challenge.endsAt > new Date()
        ? {
            code: challenge.inviteCode,
            expiresAt: challenge.inviteExpiresAt.toISOString(),
          }
        : null,
    players: await playersOf(prisma, challenge),
  }
}

export const canSee = (challenge: FullChallenge, viewerId?: string) =>
  challenge.isPublic ||
  challenge.ownerId === viewerId ||
  challenge.participants.some(({ userId }) => userId === viewerId)
