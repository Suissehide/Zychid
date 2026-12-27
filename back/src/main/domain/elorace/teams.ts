import type { Emblem, Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'

type Db = Prisma.TransactionClient

export interface TeamInput {
  /** Absent pour une nouvelle équipe. */
  id?: string
  name: string
  emblem: Emblem
}
export interface TeamsInput {
  /** Joueurs au plus par équipe. */
  size: number
  list: TeamInput[]
}

/** Deux changements simultanés attendent leur tour. */
export const lockChallenge = (db: Db, id: string) =>
  db.$queryRaw`SELECT 1 FROM "Challenge" WHERE id = ${id} FOR UPDATE`

/** Au début, un joueur sans équipe rejoint la plus petite. */
export async function settleTeams(db: Db, challengeId?: string) {
  const lost = await db.participant.findMany({
    where: {
      challengeId,
      teamId: null,
      challenge: {
        teamSize: { not: null },
        closedAt: null,
        startsAt: { lte: new Date() },
      },
    },
    orderBy: { joinedAt: 'asc' },
  })
  for (const player of lost) {
    const teams = await db.team.findMany({
      where: { challengeId: player.challengeId },
      include: { _count: { select: { participants: true } } },
      orderBy: { order: 'asc' },
    })
    const [first] = teams.sort(
      (a, b) => a._count.participants - b._count.participants,
    )
    if (first) {
      await db.participant.updateMany({
        where: {
          challengeId: player.challengeId,
          userId: player.userId,
          teamId: null,
        },
        data: { teamId: first.id },
      })
    }
  }
}

/** Remplace les équipes d'un défi à venir, ou revient au solo. */
export async function saveTeams(
  db: Db,
  challengeId: string,
  teams: TeamsInput | null,
) {
  const participants = await db.participant.findMany({
    where: { challengeId },
    include: { _count: { select: { accounts: true } } },
    orderBy: { joinedAt: 'asc' },
  })
  if (teams && participants.some(({ _count }) => _count.accounts > 1)) {
    throw new Refusal(409, 'un-compte')
  }
  if (teams && participants.length > teams.size * teams.list.length) {
    throw new Refusal(409, 'equipes-trop-petites')
  }
  await db.challenge.update({
    where: { id: challengeId },
    data: { teamSize: teams?.size ?? null },
  })
  const kept = teams?.list.flatMap(({ id }) => id ?? []) ?? []
  await db.team.deleteMany({ where: { challengeId, id: { notIn: kept } } })
  for (const [order, { id, name, emblem }] of (teams?.list ?? []).entries()) {
    const { count } = id
      ? await db.team.updateMany({
          where: { id, challengeId },
          data: { name, emblem, order },
        })
      : { count: 0 }
    if (count === 0) {
      await db.team.create({ data: { challengeId, name, emblem, order } })
    }
    // Les derniers arrivés d'une équipe devenue trop petite attendent une place.
    const extra = participants
      .filter(({ teamId }) => id && teamId === id)
      .slice(teams?.size)
    await db.participant.updateMany({
      where: { challengeId, userId: { in: extra.map((one) => one.userId) } },
      data: { teamId: null },
    })
  }
}

/** L'équipe choisie en arrivant, si elle a encore une place. */
export async function checkTeam(
  db: Db,
  challenge: { id: string; teamSize: number | null },
  userId: string,
  teamId: string | undefined,
) {
  if (challenge.teamSize === null) {
    return null
  }
  const team = await db.team.findFirst({
    where: { id: teamId ?? '', challengeId: challenge.id },
    include: { _count: { select: { participants: true } } },
  })
  if (!team) {
    throw new Refusal(400, 'equipe')
  }
  // Partir et revenir ne permet pas de changer d'équipe.
  const left = await db.departure.findFirst({
    where: { userId, team: { challengeId: challenge.id } },
  })
  if (left && left.teamId !== team.id) {
    throw new Refusal(409, 'equipes-bloquees')
  }
  if (team._count.participants >= challenge.teamSize) {
    throw new Refusal(409, 'equipe-pleine')
  }
  if (left) {
    await db.departure.deleteMany({ where: { userId, teamId: team.id } })
  }
  return team.id
}

/** L'organisateur place les joueurs, jusqu'au début. */
export async function assignTeams(
  prisma: PrismaClient,
  id: string,
  players: { userId: string; teamId: string | null }[],
) {
  await prisma.$transaction(async (tx) => {
    await lockChallenge(tx, id)
    const { teamSize, startsAt, teams } = await tx.challenge.findUniqueOrThrow({
      where: { id },
      include: { teams: true },
    })
    if (teamSize === null) {
      throw new Refusal(400, 'equipe')
    }
    if (startsAt <= new Date()) {
      throw new Refusal(409, 'equipes-bloquees')
    }
    for (const { userId, teamId } of players) {
      if (teamId && !teams.some((team) => team.id === teamId)) {
        throw new Refusal(400, 'equipe')
      }
      await tx.participant.updateMany({
        where: { challengeId: id, userId },
        data: { teamId },
      })
    }
    const sizes = await tx.participant.groupBy({
      by: ['teamId'],
      where: { challengeId: id, teamId: { not: null } },
      _count: true,
    })
    if (sizes.some(({ _count }) => _count > teamSize)) {
      throw new Refusal(409, 'equipe-pleine')
    }
  })
}

/** Retire un joueur. Après le début, son équipe garde la trace de son départ. */
export const leaveChallenge = (
  prisma: PrismaClient,
  challengeId: string,
  userId: string,
) =>
  prisma.$transaction(async (tx) => {
    await settleTeams(tx, challengeId)
    const gone = await tx.participant.findFirst({
      where: { challengeId, userId, challenge: { endsAt: { gt: new Date() } } },
      include: { challenge: true },
    })
    if (!gone) {
      return false
    }
    await tx.participant.delete({
      where: { challengeId_userId: { challengeId, userId } },
    })
    // Son ancienne invitation ne le fait pas revenir.
    await tx.invitation.deleteMany({ where: { challengeId, userId } })
    if (gone.teamId && gone.challenge.startsAt <= new Date()) {
      await tx.departure.create({ data: { teamId: gone.teamId, userId } })
    }
    return true
  })
