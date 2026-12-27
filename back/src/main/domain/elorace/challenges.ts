import type { Game, Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'
import { newInvite } from '../groups/groups'
import { recordAnswer } from './news'
import type { RankBy } from './ranking'
import type { RiotClients } from './sources'
import { readFirstRank } from './sync'
import {
  checkTeam,
  leaveChallenge,
  lockChallenge,
  saveTeams,
  settleTeams,
  type TeamsInput,
} from './teams'

const MAX_OPEN = 10
export const MAX_PLAYERS = 50
const MAX_LENGTH_MS = 366 * 24 * 60 * 60 * 1000

export interface ChallengeInput {
  name: string
  game: Game
  startsAt: Date
  endsAt: Date
  maxGames: number
  rankBy: RankBy
  isPublic: boolean
  /** Vide en solo. */
  teams: TeamsInput | null
}

const checkDates = (startsAt: Date, endsAt: Date) => {
  const length = endsAt.getTime() - startsAt.getTime()
  if (length <= 0 || endsAt <= new Date()) {
    throw new Refusal(400, 'dates')
  }
  if (length > MAX_LENGTH_MS) {
    throw new Refusal(400, 'trop-long')
  }
}

const checkAccounts = async (
  prisma: PrismaClient,
  userId: string,
  ids: string[],
) => {
  const accountIds = [...new Set(ids)]
  const accounts = await prisma.riotAccount.findMany({
    where: { userId, id: { in: accountIds } },
  })
  if (accounts.length !== accountIds.length) {
    throw new Refusal(400, 'compte')
  }
  return accounts
}

/** En équipes, un joueur à deux comptes compterait deux fois. */
const checkSingle = (accounts: unknown[], isTeamed: boolean) => {
  if (isTeamed && accounts.length > 1) {
    throw new Refusal(400, 'un-compte')
  }
}

const enter = (
  tx: Prisma.TransactionClient,
  challengeId: string,
  userId: string,
  accounts: { id: string }[],
  teamId: string | null = null,
) =>
  tx.participant.create({
    data: {
      challengeId,
      userId,
      teamId,
      accounts: { create: accounts.map(({ id }) => ({ accountId: id })) },
    },
  })

export async function createChallenge(
  prisma: PrismaClient,
  clients: RiotClients | undefined,
  userId: string,
  { accountIds, teams, ...input }: ChallengeInput & { accountIds: string[] },
) {
  // Un début déjà passé devient maintenant : rien ne compte avant l'inscription.
  const startsAt = new Date(Math.max(input.startsAt.getTime(), Date.now()))
  checkDates(startsAt, input.endsAt)
  const accounts = await checkAccounts(prisma, userId, accountIds)
  checkSingle(accounts, Boolean(teams))
  const open = await prisma.challenge.count({
    where: { ownerId: userId, endsAt: { gt: new Date() } },
  })
  if (open >= MAX_OPEN) {
    throw new Refusal(409, 'trop-de-defis')
  }
  const { id } = await prisma.$transaction(async (tx) => {
    const challenge = await tx.challenge.create({
      data: { ...input, startsAt, ...newInvite(), ownerId: userId },
    })
    if (teams) {
      await saveTeams(tx, challenge.id, teams)
    }
    // L'organisateur part dans la première équipe, et peut en changer.
    const first = await tx.team.findFirst({
      where: { challengeId: challenge.id },
      orderBy: { order: 'asc' },
    })
    await enter(tx, challenge.id, userId, accounts, first?.id)
    return challenge
  })
  await readFirstRank(prisma, clients, input.game, accounts)
  return { id }
}

/** Un lien, ou l'invitation reçue par son pseudo. */
export type InvitedBy = { inviteCode: string } | { id: string }

export async function joinChallenge(
  prisma: PrismaClient,
  clients: RiotClients | undefined,
  userId: string,
  invitedBy: InvitedBy,
  accountIds: string[],
  teamId?: string,
) {
  const accounts = await checkAccounts(prisma, userId, accountIds)
  const { id, game, isNew } = await prisma.$transaction(async (tx) => {
    // Verrou : deux arrivées simultanées ne dépassent pas la taille du défi.
    const known = await tx.challenge.findUnique({ where: invitedBy })
    await lockChallenge(tx, known?.id ?? '')
    const challenge = await tx.challenge.findUnique({
      where: invitedBy,
      include: {
        participants: { select: { userId: true } },
        invitations: { where: { userId, status: 'pending' } },
      },
    })
    if (challenge && challenge.endsAt <= new Date()) {
      throw new Refusal(410, 'defi-fini')
    }
    const isInvited =
      challenge &&
      ('id' in invitedBy
        ? challenge.invitations.length > 0
        : challenge.inviteExpiresAt >= new Date())
    if (!isInvited) {
      throw new Refusal(410, 'invitation')
    }
    const { id: found, game, participants } = challenge
    if (participants.some((one) => one.userId === userId)) {
      return { id: found, game, isNew: false }
    }
    if (participants.length >= MAX_PLAYERS) {
      throw new Refusal(409, 'defi-plein')
    }
    checkSingle(accounts, challenge.teamSize !== null)
    await settleTeams(tx, found)
    const team = await checkTeam(tx, challenge, userId, teamId)
    await enter(tx, found, userId, accounts, team)
    // Même arrivé par le lien, il répond à celui qui l'a invité par son pseudo.
    for (const { senderId } of challenge.invitations) {
      await recordAnswer(tx, found, userId, senderId, 'accepted')
    }
    return { id: found, game, isNew: true }
  })
  if (isNew) {
    await readFirstRank(prisma, clients, game, accounts)
  }
  return { id }
}

/** Seul l'organisateur gère le défi. */
export async function findOwned(
  prisma: PrismaClient,
  id: string,
  ownerId: string,
) {
  const challenge = await prisma.challenge.findFirst({ where: { id, ownerId } })
  if (!challenge) {
    throw new Refusal(403, 'defi')
  }
  return challenge
}

export const findRunning = async (
  prisma: PrismaClient,
  id: string,
  ownerId: string,
) => {
  const challenge = await findOwned(prisma, id, ownerId)
  if (challenge.endsAt <= new Date()) {
    throw new Refusal(409, 'defi-fini')
  }
  return challenge
}

/** Une fois lancé, le jeu, les équipes, le début, le maximum et la façon de gagner ne bougent plus. */
export async function editChallenge(
  prisma: PrismaClient,
  clients: RiotClients | undefined,
  id: string,
  ownerId: string,
  { teams, ...input }: Partial<ChallengeInput>,
) {
  const challenge = await findRunning(prisma, id, ownerId)
  const { startsAt = challenge.startsAt, endsAt = challenge.endsAt } = input
  const isStarted = challenge.startsAt <= new Date()
  const { game = challenge.game } = input
  const changesRules =
    teams !== undefined ||
    game !== challenge.game ||
    startsAt.getTime() !== challenge.startsAt.getTime() ||
    (input.maxGames ?? challenge.maxGames) !== challenge.maxGames ||
    (input.rankBy ?? challenge.rankBy) !== challenge.rankBy
  if (isStarted && changesRules) {
    throw new Refusal(409, 'defi-lance')
  }
  checkDates(startsAt, endsAt)
  await prisma.$transaction(async (tx) => {
    await lockChallenge(tx, id)
    await tx.challenge.update({ where: { id }, data: input })
    if (teams !== undefined) {
      await saveTeams(tx, id, teams)
    }
  })
  if (game !== challenge.game) {
    const accounts = await prisma.riotAccount.findMany({
      where: { challenges: { some: { challengeId: id } } },
    })
    await readFirstRank(prisma, clients, game, accounts)
  }
}

export async function renewInvite(
  prisma: PrismaClient,
  id: string,
  ownerId: string,
) {
  await findRunning(prisma, id, ownerId)
  await prisma.challenge.update({ where: { id }, data: newInvite() })
}

export async function removePlayer(
  prisma: PrismaClient,
  id: string,
  userId: string,
  targetId: string,
) {
  if (targetId === userId) {
    if (!(await leaveChallenge(prisma, id, userId))) {
      throw new Refusal(409, 'defi-fini')
    }
    return
  }
  // Le retrait change aussi le lien, sinon l'exclu revient avec.
  await renewInvite(prisma, id, userId)
  await leaveChallenge(prisma, id, targetId)
  await prisma.invitation.updateMany({
    where: { challengeId: id, senderId: targetId, status: 'pending' },
    data: { status: 'cancelled' },
  })
}

/** Au départ de l'organisateur, un autre joueur prend sa place. */
export async function handOver(prisma: PrismaClient, ownerId: string) {
  const owned = await prisma.challenge.findMany({
    where: { ownerId },
    include: {
      participants: {
        where: { userId: { not: ownerId } },
        orderBy: { joinedAt: 'asc' },
        take: 1,
      },
    },
  })
  for (const { id, participants } of owned) {
    const [heir] = participants
    if (heir) {
      await prisma.challenge.update({
        where: { id },
        data: { ownerId: heir.userId },
      })
    }
  }
}
