import {
  createHash,
  randomBytes,
  type ScryptOptions,
  scrypt,
  timingSafeEqual,
} from 'node:crypto'

import type { Locale } from '../../generated/client'
import type { SendMail } from '../infra/mail/mailer'
import type { PrismaClient } from '../infra/orm/prisma'
import { acceptInvite } from './accounts'
import { Refusal } from './errors'
import { closeSessions } from './sessions'

export interface Credentials {
  email: string
  password: string
}

/** Réglage conseillé par l'OWASP : 32 Mo de mémoire par essai. */
const COST: ScryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }
const RESET_MS = 60 * 60 * 1000
const RESEND_MS = 60 * 1000

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    // Le même caractère accentué peut s'écrire de deux façons selon le clavier.
    scrypt(password.normalize('NFKC'), salt, 32, COST, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  )

async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const key = await derive(password, salt)
  return `${salt.toString('base64url')}.${key.toString('base64url')}`
}

/** Sans empreinte, calcule quand même : la durée ne dit pas si l'adresse est inscrite. */
async function isRightPassword(password: string, stored?: string | null) {
  const [salt = '', expected = ''] = stored?.split('.') ?? []
  const key = await derive(password, Buffer.from(salt, 'base64url'))
  const wanted = Buffer.from(expected, 'base64url')
  return wanted.length === key.length && timingSafeEqual(wanted, key)
}

const byEmail = (email: string) => ({
  provider_subject: { provider: 'email' as const, subject: email },
})
const byUser = (userId: string) => ({
  userId_provider: { userId, provider: 'email' as const },
})
const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex')

const isDuplicate = (error: unknown) =>
  (error as { code?: string }).code === 'P2002'

const asTaken = (error: unknown) => {
  throw isDuplicate(error) ? new Refusal(409, 'adresse-prise') : error
}

export async function signUp(
  prisma: PrismaClient,
  {
    email,
    password,
    displayName,
    locale,
    invite,
    openSignup,
  }: Credentials & {
    displayName: string
    locale: Locale
    invite?: string
    openSignup: boolean
  },
) {
  const passwordHash = await hashPassword(password)
  // Une adresse déjà prise annule tout : la place de l'invitation est rendue.
  const user = await prisma
    .$transaction(async (tx) => {
      if (!(openSignup || (await acceptInvite(tx, invite)))) {
        throw new Refusal(403, 'invitation')
      }
      return tx.user.create({
        data: {
          displayName,
          locale,
          identities: {
            create: { provider: 'email', subject: email, passwordHash },
          },
        },
      })
    })
    .catch(asTaken)
  return user.id
}

export async function signInWithPassword(
  prisma: PrismaClient,
  { email, password }: Credentials,
) {
  const identity = await prisma.identity.findUnique({ where: byEmail(email) })
  const isRight = await isRightPassword(password, identity?.passwordHash)
  if (!(identity && isRight)) {
    throw new Refusal(401, 'identifiants')
  }
  return identity.userId
}

/** Ajoute la connexion par e-mail à un compte qui ne l'a pas. */
export async function addPassword(
  prisma: PrismaClient,
  userId: string,
  { email, password }: Credentials,
) {
  if (await prisma.identity.findUnique({ where: byUser(userId) })) {
    throw new Refusal(409, 'deja-un-mot-de-passe')
  }
  const passwordHash = await hashPassword(password)
  await prisma.identity
    .create({
      data: { provider: 'email', subject: email, userId, passwordHash },
    })
    .catch(asTaken)
}

export async function changePassword(
  prisma: PrismaClient,
  userId: string,
  { current, password }: { current: string; password: string },
  sessionToken?: string,
) {
  const where = byUser(userId)
  const identity = await prisma.identity.findUnique({ where })
  if (!(await isRightPassword(current, identity?.passwordHash))) {
    throw new Refusal(403, 'mot-de-passe')
  }
  const passwordHash = await hashPassword(password)
  await prisma.$transaction(async (tx) => {
    await tx.identity.update({
      where,
      data: { passwordHash, resetHash: null, resetExpiresAt: null },
    })
    await closeSessions(tx, userId, sessionToken)
  })
}

const MAIL = {
  fr: (host: string, link: string) => ({
    subject: `Ton mot de passe sur ${host}`,
    text: `Salut,

Pour choisir un nouveau mot de passe, ouvre ce lien. Il marche une seule fois, pendant une heure :
${link}

Tu n’as rien demandé ? Ignore ce message, ton mot de passe ne change pas.`,
  }),
  en: (host: string, link: string) => ({
    subject: `Your password on ${host}`,
    text: `Hi,

To pick a new password, open this link. It works once, for one hour:
${link}

Didn’t ask for this? Ignore this message, your password stays the same.`,
  }),
}

/** Envoie un lien, au plus un par minute. Ne dit jamais si l'adresse est inscrite. */
export async function sendReset(
  prisma: PrismaClient,
  sendMail: SendMail,
  { email, origin }: { email: string; origin: string },
) {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  const { count } = await prisma.identity.updateMany({
    where: {
      provider: 'email',
      subject: email,
      OR: [
        { resetExpiresAt: null },
        { resetExpiresAt: { lt: new Date(now + RESET_MS - RESEND_MS) } },
      ],
    },
    data: {
      resetHash: hashToken(token),
      resetExpiresAt: new Date(now + RESET_MS),
    },
  })
  if (count === 0) {
    return
  }
  const { user } = await prisma.identity.findUniqueOrThrow({
    where: byEmail(email),
    include: { user: true },
  })
  const write = MAIL[user.locale]
  const link = `${origin}/mot-de-passe?jeton=${token}`
  await sendMail({ to: email, ...write(new URL(origin).host, link) })
}

/** Le lien a servi : toutes les sessions se ferment, au cas où un autre y aurait accès. */
export async function resetPassword(
  prisma: PrismaClient,
  { token, password }: { token: string; password: string },
) {
  const passwordHash = await hashPassword(password)
  return prisma.$transaction(async (tx) => {
    // En une requête : le même lien ne sert pas deux fois.
    const [identity] = await tx.identity.updateManyAndReturn({
      where: {
        resetHash: hashToken(token),
        resetExpiresAt: { gt: new Date() },
      },
      data: { passwordHash, resetHash: null, resetExpiresAt: null },
    })
    if (!identity) {
      throw new Refusal(410, 'lien-expire')
    }
    await closeSessions(tx, identity.userId)
    return identity.userId
  })
}
