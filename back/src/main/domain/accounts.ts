import type { Prisma } from '../../generated/client'
import type { Profile, ProviderName } from '../infra/oauth/providers'
import type { PrismaClient } from '../infra/orm/prisma'

export type SignInError = 'invitation' | 'deja-lie'
export type SignInResult = { userId: string } | { error: SignInError }

interface SignInParams {
  provider: ProviderName
  profile: Profile
  /** Joueur déjà connecté : la connexion s'ajoute à son compte. */
  currentUserId?: string
  inviteCode?: string
  openSignup: boolean
}

async function link(
  prisma: PrismaClient,
  userId: string,
  provider: ProviderName,
  subject: string,
): Promise<SignInResult> {
  const { count } = await prisma.identity.createMany({
    data: { provider, subject, userId },
    skipDuplicates: true,
  })
  return count === 1 ? { userId } : { error: 'deja-lie' }
}

/** Vérifie l'invitation d'une inscription, et prend une place si c'est un code. */
export async function acceptInvite(
  tx: Prisma.TransactionClient,
  inviteCode = '',
) {
  // Décompte en une seule requête : deux inscriptions simultanées ne partagent pas la dernière place.
  const used = await tx.$executeRaw`
    UPDATE "Invite" SET uses = uses + 1
    WHERE code = ${inviteCode} AND uses < "maxUses" AND "expiresAt" > now()`
  if (used) {
    return true
  }
  // Le lien d'un groupe, d'un défi ou d'un Soul Link vaut invitation : un ami arrive sans code.
  const link = { inviteCode, inviteExpiresAt: { gt: new Date() } }
  return Boolean(
    (await tx.group.count({ where: link })) ||
      (await tx.soulLink.count({
        where: { code: inviteCode, runs: { some: {} } },
      })) ||
      (await tx.challenge.count({
        where: { ...link, endsAt: { gt: new Date() } },
      })),
  )
}

export async function signIn(
  prisma: PrismaClient,
  params: SignInParams,
): Promise<SignInResult> {
  const { provider, profile, currentUserId, inviteCode, openSignup } = params
  const { subject, displayName, avatarUrl } = profile

  const identity = await prisma.identity.findUnique({
    where: { provider_subject: { provider, subject } },
  })
  if (identity) {
    return currentUserId && currentUserId !== identity.userId
      ? { error: 'deja-lie' }
      : { userId: identity.userId }
  }
  if (currentUserId) {
    return link(prisma, currentUserId, provider, subject)
  }

  return prisma.$transaction(async (tx) => {
    if (!(openSignup || (await acceptInvite(tx, inviteCode)))) {
      return { error: 'invitation' as const }
    }
    const user = await tx.user.create({
      data: {
        displayName: displayName.trim().slice(0, 16),
        avatarUrl,
        identities: { create: { provider, subject } },
      },
    })
    return { userId: user.id }
  })
}
