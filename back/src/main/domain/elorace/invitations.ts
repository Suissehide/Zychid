import type { InvitationStatus, InvitesFrom } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'
import { MAX_PLAYERS } from './challenges'
import { recordAnswer } from './news'
import { player } from './views'

const SHOWN = 8
const READ = 50
/** En dessous, seul le pseudo exact est cherché. */
const MIN_SEARCH = 3

type State = 'free' | 'in' | 'invited' | 'declined' | 'closed'

/** Tout inscrit peut inviter, comme il peut déjà partager le lien. */
async function findOpen(
  prisma: PrismaClient,
  challengeId: string,
  userId: string,
) {
  const challenge = await prisma.challenge.findFirst({
    where: {
      id: challengeId,
      OR: [{ ownerId: userId }, { participants: { some: { userId } } }],
    },
    include: { participants: { select: { userId: true } }, invitations: true },
  })
  if (!challenge) {
    throw new Refusal(403, 'inviter')
  }
  if (challenge.endsAt <= new Date()) {
    throw new Refusal(409, 'defi-fini')
  }
  return challenge
}

/** Combien de défis chaque joueur partage avec celui-ci. */
async function sharedWith(
  prisma: PrismaClient,
  userId: string,
  ids?: string[],
) {
  const rows = await prisma.participant.groupBy({
    by: ['userId'],
    where: {
      userId: { not: userId, in: ids },
      challenge: { participants: { some: { userId } } },
    },
    _count: true,
  })
  return new Map(rows.map((row) => [row.userId, row._count]))
}

const accepts = (
  { invitesFrom, blocks }: { invitesFrom: InvitesFrom; blocks: unknown[] },
  shared: number,
) =>
  blocks.length === 0 &&
  (invitesFrom === 'everyone' || (invitesFrom === 'friends' && shared > 0))

/** Les joueurs dont le pseudo correspond ; sans recherche, ceux avec qui on a déjà joué. */
export async function findPlayers(
  prisma: PrismaClient,
  challengeId: string,
  userId: string,
  search: string,
) {
  const challenge = await findOpen(prisma, challengeId, userId)
  const shared = await sharedWith(prisma, userId)
  // Prisma laisse passer les jokers de LIKE.
  const literal = search.replace(/[\\%_]/g, '\\$&')
  const matches =
    search.length < MIN_SEARCH ? { equals: literal } : { contains: literal }
  // ponytail: les 50 premiers par ordre alphabétique, à trier en base si le site grandit.
  const users = await prisma.user.findMany({
    where: search
      ? {
          id: { not: userId },
          displayName: { ...matches, mode: 'insensitive' },
        }
      : { id: { in: [...shared.keys()] } },
    include: {
      blocks: { where: { blockedId: userId } },
      accounts: { take: 1 },
    },
    orderBy: { displayName: 'asc' },
    ...(search && { take: READ }),
  })
  const stateOf = (user: (typeof users)[number]): State => {
    if (challenge.participants.some((one) => one.userId === user.id)) {
      return 'in'
    }
    const sent = challenge.invitations.find((one) => one.userId === user.id)
    if (sent?.status === 'pending') {
      return 'invited'
    }
    if (!accepts(user, shared.get(user.id) ?? 0)) {
      return 'closed'
    }
    return sent?.status === 'declined' ? 'declined' : 'free'
  }
  const exact = search.toLowerCase()
  const isExact = (name: string) => Number(name.toLowerCase() === exact)
  const rows = users
    .map((user) => {
      const { id, displayName, avatarUrl } = user
      const [account] = user.accounts
      return {
        id,
        displayName,
        avatarUrl,
        riotId: account ? `${account.gameName}#${account.tagLine}` : null,
        shared: shared.get(id) ?? 0,
        state: stateOf(user),
      }
    })
    .filter(({ state }) => search || (state !== 'in' && state !== 'closed'))
    .sort(
      (a, b) =>
        isExact(b.displayName) - isExact(a.displayName) || b.shared - a.shared,
    )
    .slice(0, SHOWN)
  // Deux joueurs peuvent porter le même pseudo : le Riot ID les distingue.
  return rows.map(({ riotId, ...row }) => ({
    ...row,
    riotId: rows.some(
      (one) => one.id !== row.id && one.displayName === row.displayName,
    )
      ? riotId
      : null,
  }))
}

export async function sendInvitation(
  prisma: PrismaClient,
  challengeId: string,
  senderId: string,
  userId: string,
) {
  const challenge = await findOpen(prisma, challengeId, senderId)
  if (challenge.participants.some((one) => one.userId === userId)) {
    throw new Refusal(409, 'deja-inscrit')
  }
  const pending = challenge.invitations.filter(
    ({ status }) => status === 'pending',
  )
  if (pending.some((one) => one.userId === userId)) {
    return
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { blocks: { where: { blockedId: senderId } } },
  })
  const shared = await sharedWith(prisma, senderId, [userId])
  if (!user || !accepts(user, shared.get(userId) ?? 0)) {
    throw new Refusal(409, 'pas-d-invitations')
  }
  if (pending.length >= MAX_PLAYERS) {
    throw new Refusal(409, 'trop-d-invitations')
  }
  const sent = { senderId, status: 'pending', sentAt: new Date() } as const
  await prisma.invitation.upsert({
    where: { challengeId_userId: { challengeId, userId } },
    create: { challengeId, userId, ...sent },
    update: sent,
  })
}

/** L'organisateur suit toutes les invitations, un joueur seulement les siennes. */
export async function listSent(
  prisma: PrismaClient,
  challengeId: string,
  userId: string,
) {
  const { ownerId, participants } = await findOpen(prisma, challengeId, userId)
  const sent = await prisma.invitation.findMany({
    where: {
      challengeId,
      status: { not: 'cancelled' },
      senderId: ownerId === userId ? undefined : userId,
    },
    include: { user: player },
    orderBy: { sentAt: 'desc' },
  })
  return sent.map(({ user, status, sentAt }) => ({
    ...user,
    sentAt: sentAt.toISOString(),
    status: participants.some((one) => one.userId === user.id)
      ? ('joined' as const)
      : status,
  }))
}

export async function cancelInvitation(
  prisma: PrismaClient,
  challengeId: string,
  senderId: string,
  userId: string,
) {
  const { ownerId } = await findOpen(prisma, challengeId, senderId)
  await prisma.invitation.updateMany({
    where: {
      challengeId,
      userId,
      status: 'pending',
      senderId: ownerId === senderId ? undefined : senderId,
    },
    data: { status: 'cancelled' },
  })
}

/** Les invitations qui attendent une réponse. */
export async function listReceived(prisma: PrismaClient, userId: string) {
  const received = await prisma.invitation.findMany({
    where: {
      userId,
      status: 'pending',
      sender: { blockedBy: { none: { userId } } },
      challenge: {
        endsAt: { gt: new Date() },
        participants: { none: { userId } },
      },
    },
    include: {
      sender: player,
      challenge: { include: { _count: { select: { participants: true } } } },
    },
    orderBy: { sentAt: 'desc' },
  })
  return received.map(({ sender, sentAt, challenge }) => ({
    challengeId: challenge.id,
    name: challenge.name,
    game: challenge.game,
    startsAt: challenge.startsAt.toISOString(),
    endsAt: challenge.endsAt.toISOString(),
    players: challenge._count.participants,
    sender,
    sentAt: sentAt.toISOString(),
  }))
}

/** Refuse, ou revient sur son refus. */
export async function answerInvitation(
  prisma: PrismaClient,
  challengeId: string,
  userId: string,
  from: InvitationStatus,
  to: InvitationStatus,
) {
  await prisma.$transaction(async (tx) => {
    const [invitation] = await tx.invitation.updateManyAndReturn({
      where: { challengeId, userId, status: { in: [from, to] } },
      data: { status: to },
    })
    if (!invitation) {
      throw new Refusal(410, 'invitation')
    }
    await recordAnswer(
      tx,
      challengeId,
      userId,
      invitation.senderId,
      to === 'declined' ? 'declined' : null,
    )
  })
}

/** Bloque celui qui a envoyé cette invitation. */
export async function blockSender(
  prisma: PrismaClient,
  challengeId: string,
  userId: string,
) {
  const invitation = await prisma.invitation.findUnique({
    where: { challengeId_userId: { challengeId, userId } },
  })
  if (!invitation) {
    throw new Refusal(410, 'invitation')
  }
  await prisma.block.createMany({
    data: { userId, blockedId: invitation.senderId },
    skipDuplicates: true,
  })
}
