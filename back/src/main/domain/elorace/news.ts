import type { Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { lockChallenge } from './teams'
import { loadUnits, type Unit } from './units'
import { challengeInclude } from './views'

const KEPT_MS = 30 * 24 * 60 * 60 * 1000
/** Revenir plus tôt, c'est encore la même visite : les nouvelles restent. */
const VISIT_MS = 30 * 60 * 1000

/** Place de chaque joueur ou équipe à la lecture précédente. */
type Standing = Record<string, number | null>

const about = ({ id, isTeam }: Unit) =>
  isTeam ? { teamId: id } : { aboutId: id }

/** Le seul premier ; vide à égalité. */
const leaderOf = (units: Unit[]) => {
  const first = units.filter(({ place }) => place === 1)
  return first.length === 1 ? first[0] : undefined
}

/** Ceux qui étaient devant et sont maintenant derrière, le mieux placé d'abord. */
const passedBy = (unit: Unit, units: Unit[], before: Standing) => {
  const was = before[unit.id]
  return units.filter((other) => {
    const otherWas = before[other.id]
    return (
      was &&
      otherWas &&
      unit.place &&
      other.place &&
      otherWas < was &&
      unit.place < other.place
    )
  })
}

/** Remplace les anciens dépassements qui ne sont plus vrais, et raconte les nouveaux. */
async function recordPassed(
  tx: Prisma.TransactionClient,
  challengeId: string,
  units: Unit[],
  before: Standing,
) {
  for (const unit of units) {
    const passed = passedBy(unit, units, before)
    for (const other of passed) {
      await tx.news.deleteMany({
        where: {
          challengeId,
          kind: 'passed',
          OR: [
            { userId: { in: other.userIds }, ...about(unit) },
            { userId: { in: unit.userIds }, ...about(other) },
          ],
        },
      })
    }
    const [closest] = passed
    if (closest) {
      await tx.news.createMany({
        data: unit.userIds.map((userId) => ({
          userId,
          challengeId,
          kind: 'passed' as const,
          place: unit.place,
          ...about(closest),
        })),
      })
    }
  }
}

/** Les autres apprennent qui mène ; le nouveau premier le sait par son dépassement. */
async function recordLeader(
  tx: Prisma.TransactionClient,
  challengeId: string,
  units: Unit[],
  leader: Unit,
  isBack: boolean,
) {
  await tx.news.deleteMany({ where: { challengeId, kind: 'lead' } })
  await tx.news.createMany({
    data: units
      .filter(({ id }) => id !== leader.id)
      .flatMap(({ userIds, value }) =>
        userIds.map((userId) => ({
          userId,
          challengeId,
          kind: 'lead' as const,
          isBack,
          gap:
            value === null || leader.value === null
              ? null
              : leader.value - value,
          ...about(leader),
        })),
      ),
  })
}

/** Après chaque lecture de Riot : ce qui a bougé depuis la précédente. */
export async function recordNews(
  prisma: PrismaClient,
  challengeId: string,
  readFailed: boolean,
) {
  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: challengeInclude(),
  })
  if (!challenge) {
    return
  }
  const units = await loadUnits(prisma, challenge)
  const leader = leaderOf(units)
  await prisma.$transaction(async (tx) => {
    await lockChallenge(tx, challengeId)
    const known = await tx.challenge.findUnique({ where: { id: challengeId } })
    // Un premier classement incomplet ferait croire à des dépassements ensuite.
    if (!known || (known.standing === null && readFailed)) {
      return
    }
    if (known.standing !== null) {
      await recordPassed(tx, challengeId, units, known.standing as Standing)
      if (leader && leader.id !== known.leaders.at(-1)) {
        const isBack = known.leaders.includes(leader.id)
        await recordLeader(tx, challengeId, units, leader, isBack)
      }
    }
    await tx.challenge.update({
      where: { id: challengeId },
      data: {
        standing: Object.fromEntries(units.map(({ id, place }) => [id, place])),
        leaders: leader
          ? [...known.leaders.filter((id) => id !== leader.id), leader.id]
          : known.leaders,
      },
    })
  })
}

/** La réponse d'un invité, pour celui qui l'a invité ; vide s'il revient sur son refus. */
export async function recordAnswer(
  tx: Prisma.TransactionClient,
  challengeId: string,
  aboutId: string,
  userId: string,
  kind: 'accepted' | 'declined' | null,
) {
  await tx.news.deleteMany({
    where: {
      challengeId,
      aboutId,
      userId,
      kind: { in: ['accepted', 'declined'] },
    },
  })
  if (kind) {
    await tx.news.create({ data: { challengeId, aboutId, userId, kind } })
  }
}

export const dropOldNews = (prisma: PrismaClient) =>
  prisma.news.deleteMany({
    where: { at: { lt: new Date(Date.now() - KEPT_MS) } },
  })

/** Ce qui a bougé depuis la visite précédente. Lire la liste compte comme une visite. */
export async function readNews(prisma: PrismaClient, userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })
  const { homeSeenAt } = user
  const now = new Date()
  const isNewVisit =
    !homeSeenAt || now.getTime() - homeSeenAt.getTime() > VISIT_MS
  const newsFrom = isNewVisit ? homeSeenAt : user.newsFrom
  // Deux onglets ouverts ensemble ne comptent qu'une visite.
  await prisma.user.updateMany({
    where: { id: userId, homeSeenAt },
    data: { homeSeenAt: now, newsFrom },
  })
  if (!user.showNews) {
    return []
  }
  const news = await prisma.news.findMany({
    where: {
      userId,
      at: {
        gt: new Date(
          Math.max(newsFrom?.getTime() ?? 0, now.getTime() - KEPT_MS),
        ),
      },
      challenge: {
        OR: [
          { isPublic: true },
          { ownerId: userId },
          { participants: { some: { userId } } },
        ],
      },
    },
    include: {
      about: { select: { displayName: true } },
      team: { select: { name: true } },
      challenge: {
        select: { name: true, _count: { select: { participants: true } } },
      },
    },
    orderBy: { at: 'desc' },
  })
  return news.map(({ id, kind, place, gap, isBack, at, ...one }) => ({
    id,
    kind,
    place,
    gap,
    isBack,
    at: at.toISOString(),
    challengeId: one.challengeId,
    challenge: one.challenge.name,
    players: one.challenge._count.participants,
    name: one.team?.name ?? one.about?.displayName ?? '',
    isTeam: one.team !== null,
  }))
}
