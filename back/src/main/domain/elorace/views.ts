import type { Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import {
  loadLolRacers,
  loadTftRacers,
  type RacerAccount,
  type TftPlayed,
} from './racers'
import { gains, type Played, type Racer, withMoves } from './ranking'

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

/** L'élément le plus fréquent, et combien de fois il revient. */
const mostOf = <T>(items: T[]) => {
  const count = new Map<T, number>()
  for (const item of items) {
    count.set(item, (count.get(item) ?? 0) + 1)
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]
}

/** L'unité la plus souvent posée en fin de partie, avec sa meilleure version. */
const mainUnit = (games: TftPlayed[]) => {
  const boards = games.map(({ units }) => [
    ...new Set(units.map(({ id }) => id)),
  ])
  const [id, count] = mostOf(boards.flat()) ?? []
  return id && count
    ? {
        id,
        games: count,
        stars: Math.max(
          ...games.flatMap(({ units }) =>
            units.filter((unit) => unit.id === id).map(({ stars }) => stars),
          ),
        ),
      }
    : null
}

/** Une ligne par compte dans l'ordre du classement, avec leurs parties comptées et leur courbe. */
function rowsOf<G extends Played>(
  challenge: FullChallenge,
  racers: (Omit<Racer<G>, 'accounts'> & { accounts: RacerAccount<G>[] })[],
) {
  const rules = {
    game: challenge.game,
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

const playersOf = async (prisma: PrismaClient, challenge: FullChallenge) =>
  challenge.game === 'tft'
    ? rowsOf(challenge, await loadTftRacers(prisma, challenge)).map((row) => ({
        ...row,
        champion: null,
        unit: mainUnit(row.games),
      }))
    : rowsOf(challenge, await loadLolRacers(prisma, challenge)).map((row) => ({
        ...row,
        champion:
          mostOf(row.games.map(({ championId }) => championId))?.[0] ?? null,
        unit: null,
      }))

const headOf = (challenge: FullChallenge, viewerId: string | undefined) => ({
  id: challenge.id,
  name: challenge.name,
  game: challenge.game,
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
