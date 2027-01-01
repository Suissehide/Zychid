import type { Challenge, Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { nextReadAt } from '../riot/cooldown'
import type { Live } from './live'
import {
  loadLolRacers,
  loadTftRacers,
  type RacerAccount,
  type TftPlayed,
} from './racers'
import {
  gains,
  type Played,
  type Racer,
  teamsWithMoves,
  withMoves,
} from './ranking'

export const player = {
  select: { id: true, displayName: true, avatarUrl: true },
}

export const challengeInclude = (viewerId = '') =>
  ({
    owner: player,
    participants: { include: { user: player }, orderBy: { joinedAt: 'asc' } },
    teams: {
      include: { departures: { include: { user: player } } },
      orderBy: { order: 'asc' },
    },
    favourites: { where: { userId: viewerId } },
    discord: { select: { name: true, failedAt: true } },
  }) satisfies Prisma.ChallengeInclude

type FullChallenge = Prisma.ChallengeGetPayload<{
  include: ReturnType<typeof challengeInclude>
}>

/** L'élément le plus fréquent, et combien de fois il revient. */
export const mostOf = <T>(items: T[]) => {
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

export const rulesOf = (challenge: Challenge) => ({
  game: challenge.game,
  startsAt: challenge.startsAt.getTime(),
  endsAt: challenge.endsAt.getTime(),
  maxGames: challenge.maxGames,
  rankBy: challenge.rankBy,
})

/** Les équipes dans l'ordre de leur classement ; aucune en solo. */
function teamsOf<G extends Played>(
  challenge: FullChallenge,
  racers: Racer<G>[],
) {
  const teams = challenge.teams.map(({ id }) => ({
    id,
    memberIds: challenge.participants
      .filter(({ teamId }) => teamId === id)
      .map(({ userId }) => userId),
  }))
  if (teams.length === 0) {
    return []
  }
  const ranked = teamsWithMoves(rulesOf(challenge), racers, teams, Date.now())
  return ranked.flatMap((row) => {
    const team = challenge.teams.find(({ id }) => id === row.id)
    return team
      ? [
          {
            ...row,
            name: team.name,
            emblem: team.emblem,
            order: team.order,
            gone: team.departures.map(({ user, at }) => ({
              ...user,
              at: at.toISOString(),
            })),
          },
        ]
      : []
  })
}

/** Une ligne par compte dans l'ordre du classement, avec leurs parties comptées et leur courbe. */
function rowsOf<G extends Played>(
  challenge: FullChallenge,
  racers: (Omit<Racer<G>, 'accounts'> & { accounts: RacerAccount<G>[] })[],
) {
  return withMoves(rulesOf(challenge), racers, Date.now()).map((row) => {
    const accounts = racers.find(({ id }) => id === row.userId)?.accounts ?? []
    const account = accounts.find(({ id }) => id === row.id)
    const lp = gains(account?.readings ?? [], account?.games ?? [])
    const user = challenge.participants.find((one) => one.userId === row.userId)
    return {
      ...row,
      teamId: user?.teamId ?? null,
      displayName: user?.user.displayName ?? '',
      avatarUrl: user?.user.avatarUrl ?? null,
      account: account
        ? {
            id: account.id,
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

/** Le live va sur la ligne la mieux placée du joueur : on ne sait pas quel compte il joue. */
function withLive<T extends { userId: string }>(
  { game, startsAt, endsAt }: FullChallenge,
  rows: T[],
  live: Live | undefined,
) {
  const now = new Date()
  const isActive = startsAt <= now && now < endsAt
  const seen = new Set<string>()
  return rows.map((row) => {
    const isFirst = !seen.has(row.userId)
    seen.add(row.userId)
    return {
      ...row,
      live: (isActive && isFirst && live?.find(row.userId, game)) || null,
    }
  })
}

/** Les joueurs et les équipes, classés. */
async function rankedOf(
  prisma: PrismaClient,
  challenge: FullChallenge,
  live?: Live,
) {
  if (challenge.game === 'tft') {
    const racers = await loadTftRacers(prisma, challenge)
    return {
      teams: teamsOf(challenge, racers),
      players: withLive(challenge, rowsOf(challenge, racers), live).map(
        (row) => ({
          ...row,
          champion: null,
          unit: mainUnit(row.games),
        }),
      ),
    }
  }
  const racers = await loadLolRacers(prisma, challenge)
  return {
    teams: teamsOf(challenge, racers),
    players: withLive(challenge, rowsOf(challenge, racers), live).map(
      (row) => ({
        ...row,
        champion:
          mostOf(row.games.map(({ championId }) => championId))?.[0] ?? null,
        unit: null,
      }),
    ),
  }
}

const headOf = (challenge: FullChallenge, viewerId: string | undefined) => ({
  id: challenge.id,
  name: challenge.name,
  game: challenge.game,
  startsAt: challenge.startsAt.toISOString(),
  endsAt: challenge.endsAt.toISOString(),
  maxGames: challenge.maxGames,
  rankBy: challenge.rankBy,
  isPublic: challenge.isPublic,
  teamSize: challenge.teamSize,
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
  live: Live | undefined,
  viewerId: string,
) {
  const { teams, players } = await rankedOf(prisma, challenge, live)
  return {
    ...headOf(challenge, viewerId),
    teams,
    players: players.map(({ games, curve: _, ...row }) => ({
      ...row,
      played: games.length,
    })),
  }
}

export async function toChallengePage(
  prisma: PrismaClient,
  challenge: FullChallenge,
  live: Live | undefined,
  viewerId: string | undefined,
) {
  const head = headOf(challenge, viewerId)
  return {
    ...head,
    readAt: challenge.readAt?.toISOString() ?? null,
    readFailed: challenge.readFailed,
    nextReadAt: nextReadAt(challenge.triedAt),
    overlayKey:
      challenge.participants.find(({ userId }) => userId === viewerId)
        ?.overlayKey ?? null,
    invite:
      (head.isIn || head.isOwner) && challenge.endsAt > new Date()
        ? {
            code: challenge.inviteCode,
            expiresAt: challenge.inviteExpiresAt.toISOString(),
          }
        : null,
    /** Le nom du salon Discord qui reçoit les messages, pour les inscrits. */
    discord:
      (head.isIn || head.isOwner) &&
      challenge.discord &&
      !challenge.discord.failedAt
        ? challenge.discord.name
        : null,
    ...(await rankedOf(prisma, challenge, live)),
  }
}

/** Ce que montre l'invitation d'un défi en équipes : qui est où, et son rang. */
async function toInviteTeams(prisma: PrismaClient, challenge: FullChallenge) {
  if (challenge.teamSize === null) {
    return []
  }
  const { players } = await rankedOf(prisma, challenge)
  return challenge.teams.map(({ id, name, emblem }) => ({
    id,
    name,
    emblem,
    // Le dernier arrivé à la fin.
    members: challenge.participants
      .filter(({ teamId }) => teamId === id)
      .map(({ user }) => ({
        ...user,
        rank: players.find(({ userId }) => userId === user.id)?.rank ?? null,
      })),
  }))
}

/** Ce qu'un invité voit du défi avant de répondre. */
export async function toInvite(
  prisma: PrismaClient,
  challenge: FullChallenge,
  viewerId: string | undefined,
  isExpired: boolean,
) {
  const isIn = challenge.participants.some(({ userId }) => userId === viewerId)
  return {
    name: challenge.name,
    game: challenge.game,
    owner: challenge.owner,
    startsAt: challenge.startsAt.toISOString(),
    endsAt: challenge.endsAt.toISOString(),
    maxGames: challenge.maxGames,
    rankBy: challenge.rankBy,
    isExpired,
    challengeId: isIn ? challenge.id : null,
    players: isExpired ? [] : challenge.participants.map(({ user }) => user),
    teamSize: challenge.teamSize,
    teams: isExpired ? [] : await toInviteTeams(prisma, challenge),
  }
}

export const canSee = (challenge: FullChallenge, viewerId?: string) =>
  challenge.isPublic ||
  challenge.ownerId === viewerId ||
  challenge.participants.some(({ userId }) => userId === viewerId)
