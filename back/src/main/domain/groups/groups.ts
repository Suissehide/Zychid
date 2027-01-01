import { randomBytes } from 'node:crypto'

import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'

const INVITE_MS = 30 * 24 * 60 * 60 * 1000
const MAX_MEMBERS = 50
const MAX_GROUPS = 10

export const newInvite = () => ({
  inviteCode: randomBytes(9).toString('base64url'),
  inviteExpiresAt: new Date(Date.now() + INVITE_MS),
})

export async function createGroup(
  prisma: PrismaClient,
  userId: string,
  input: { name: string; isPrivate: boolean; draw?: number[] },
) {
  if (
    (await prisma.group.count({ where: { ownerId: userId } })) >= MAX_GROUPS
  ) {
    throw new Refusal(409, 'trop-de-groupes')
  }
  return prisma.group.create({
    data: {
      ...input,
      ...newInvite(),
      ownerId: userId,
      members: { create: { userId } },
    },
  })
}

export function joinGroup(
  prisma: PrismaClient,
  userId: string,
  inviteCode: string,
  runId?: string,
) {
  return prisma.$transaction(async (tx) => {
    // Verrou : deux arrivées simultanées ne dépassent pas la taille du groupe.
    await tx.$queryRaw`SELECT 1 FROM "Group" WHERE "inviteCode" = ${inviteCode} FOR UPDATE`
    const group = await tx.group.findUnique({
      where: { inviteCode },
      include: { members: true },
    })
    if (!group || group.inviteExpiresAt < new Date()) {
      throw new Refusal(410, 'invitation')
    }
    if (!group.members.some((member) => member.userId === userId)) {
      if (group.members.length >= MAX_MEMBERS) {
        throw new Refusal(409, 'groupe-plein')
      }
      await tx.groupMember.create({ data: { groupId: group.id, userId } })
    }
    if (runId) {
      if (group.draw.length > 0) {
        // Un run déjà commencé n'a pas le départ commun.
        throw new Refusal(409, 'meme-depart')
      }
      await tx.run.updateMany({
        where: { id: runId, userId, groupId: null, endedAt: null },
        data: { groupId: group.id },
      })
    }
    return { id: group.id }
  })
}

/** Les runs du joueur continuent, mais sortent du classement. */
export async function leaveGroup(
  prisma: PrismaClient,
  groupId: string,
  userId: string,
) {
  await prisma.$transaction(async (tx) => {
    await tx.groupMember.deleteMany({ where: { groupId, userId } })
    await tx.run.updateMany({
      where: { groupId, userId },
      data: { groupId: null },
    })
    const heir = await tx.groupMember.findFirst({ where: { groupId } })
    if (heir) {
      await tx.group.updateMany({
        where: { id: groupId, ownerId: userId },
        data: { ownerId: heir.userId },
      })
    } else {
      await tx.group.deleteMany({ where: { id: groupId } })
    }
  })
}
