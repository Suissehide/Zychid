import { createHash, randomBytes } from 'node:crypto'

import type { PrismaClient } from '../infra/orm/prisma'

export const SESSION_DAYS = 30
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000

const hash = (token: string) => createHash('sha256').update(token).digest('hex')

export async function openSession(prisma: PrismaClient, userId: string) {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  await prisma.session.deleteMany({
    where: { expiresAt: { lt: new Date(now) } },
  })
  await prisma.session.create({
    data: {
      tokenHash: hash(token),
      userId,
      expiresAt: new Date(now + SESSION_MS),
    },
  })
  return token
}

export async function findSessionUser(
  prisma: PrismaClient,
  token: string | undefined,
) {
  if (!token) {
    return null
  }
  const session = await prisma.session.findUnique({
    where: { tokenHash: hash(token) },
    include: { user: { include: { identities: true } } },
  })
  return session && session.expiresAt > new Date() ? session.user : null
}

/** Ferme toutes les sessions du joueur, sauf celle de `keep`. */
export async function closeSessions(
  prisma: Pick<PrismaClient, 'session'>,
  userId: string,
  keep?: string,
) {
  await prisma.session.deleteMany({
    where: { userId, ...(keep && { tokenHash: { not: hash(keep) } }) },
  })
}

export async function closeSession(prisma: PrismaClient, token: string) {
  await prisma.session.deleteMany({ where: { tokenHash: hash(token) } })
}
