import type { DiscordChannel, DiscordEvent } from '../../../generated/client'
import type { DiscordClient } from '../../infra/discord/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'
import { current } from '../nuzlol/engine'
import { stateOf } from '../nuzlol/runs'
import { capturedBy, linkedIn } from './run-messages'
import { TEXTS, usernameOf } from './texts'

/** Un salon sert à un défi ou à un run. */
export type Target = { challengeId: string } | { runId: string }

export const EVENTS = {
  challenge: ['start', 'lastDay', 'leader', 'result'],
  run: ['death', 'over', 'capture'],
} as const satisfies Record<string, DiscordEvent[]>

/** Au départ, tout pour un défi ; les captures d'un run seraient trop nombreuses. */
const FIRST_EVENTS = {
  challenge: [...EVENTS.challenge],
  run: ['death', 'over'],
} satisfies Record<string, DiscordEvent[]>

const WEBHOOK =
  /^https:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/api(?:\/v\d{1,2})?\/webhooks\/(\d{17,20})\/([\w-]{20,100})\/?$/

/** Ne garde que l'identifiant et le jeton : le serveur n'appelle jamais une autre adresse. */
export const readWebhook = (link: string) => {
  const [, id, token] = WEBHOOK.exec(link) ?? []
  if (!(id && token)) {
    throw new Refusal(400, 'lien-discord')
  }
  return `${id}/${token}`
}

/** Discord en panne : ce n'est pas la faute du lien. */
const orDown = <T>(answer: Promise<T>) =>
  answer.catch(() => {
    throw new Refusal(502, 'discord')
  })

export interface NewChannel {
  link: string
  name: string
  timeZone: string
}

/** D'où partir : ce qui est déjà arrivé n'est pas annoncé après coup. */
const startOf = async (prisma: PrismaClient, target: Target) => {
  if (!('runId' in target)) {
    return { announcedLeader: null, leaderAt: null }
  }
  const run = await prisma.run.findUniqueOrThrow({
    where: { id: target.runId },
  })
  const state = current(stateOf(run))
  return {
    lastGame: state.games,
    captured: capturedBy(run.starters, state),
    linkedDeaths: linkedIn(state),
  }
}

export async function linkChannel(
  prisma: PrismaClient,
  discord: DiscordClient,
  target: Target,
  { id: linkedById, siteOrigin: origin }: { id: string; siteOrigin: string },
  { link, name, timeZone }: NewChannel,
) {
  const webhook = readWebhook(link)
  if (!(await orDown(discord.check(webhook)))) {
    throw new Refusal(400, 'webhook')
  }
  const data = {
    webhook,
    name,
    timeZone,
    origin,
    linkedById,
    linkedAt: new Date(),
    failedAt: null,
    ...(await startOf(prisma, target)),
  }
  const events = 'runId' in target ? FIRST_EVENTS.run : FIRST_EVENTS.challenge
  await prisma.discordChannel.upsert({
    where: target,
    create: { ...target, ...data, events },
    update: data,
  })
}

export interface ChannelSettings {
  events?: DiscordEvent[]
  isQuiet?: boolean
  mentions?: boolean
}

const findChannel = async (prisma: PrismaClient, target: Target) => {
  const channel = await prisma.discordChannel.findUnique({
    where: target,
    include: { linkedBy: { select: { displayName: true, locale: true } } },
  })
  if (!channel) {
    throw new Refusal(404, 'introuvable')
  }
  return channel
}

export async function changeChannel(
  prisma: PrismaClient,
  target: Target,
  settings: ChannelSettings,
) {
  const { events } = await findChannel(prisma, target)
  // Rallumé, il repart du meneur actuel au lieu d'annoncer un vieux changement.
  const isLeaderBack =
    settings.events?.includes('leader') && !events.includes('leader')
  await prisma.discordChannel.update({
    where: target,
    data: { ...settings, ...(isLeaderBack && { announcedLeader: null }) },
  })
}

export const unlinkChannel = (prisma: PrismaClient, target: Target) =>
  prisma.discordChannel.deleteMany({ where: target })

/** Le réglage tel que son propriétaire le voit : jamais le lien. */
export async function readChannel(prisma: PrismaClient, target: Target) {
  const channel = await prisma.discordChannel.findUnique({
    where: target,
    include: { linkedBy: { select: { displayName: true } } },
  })
  return (
    channel && {
      name: channel.name,
      linkedBy: channel.linkedBy.displayName,
      linkedAt: channel.linkedAt.toISOString(),
      isBroken: channel.failedAt !== null,
      events: channel.events,
      isQuiet: channel.isQuiet,
      mentions: channel.mentions,
    }
  )
}

/** Un refus reste noté jusqu'à ce qu'un message passe ou qu'un autre salon soit relié. */
export const noteAnswer = (
  prisma: PrismaClient,
  { id, webhook }: DiscordChannel,
  isSent: boolean,
) =>
  prisma.discordChannel.updateMany({
    // Un autre salon a pu être relié pendant l'envoi.
    where: { id, webhook },
    data: { failedAt: isSent ? null : new Date() },
  })

export async function testChannel(
  prisma: PrismaClient,
  discord: DiscordClient,
  target: Target,
  subject: string,
) {
  const channel = await findChannel(prisma, target)
  const texts = TEXTS[channel.linkedBy.locale]
  const isSent = await orDown(
    discord.send(channel.webhook, {
      username: usernameOf(channel),
      ...texts.test(subject),
    }),
  )
  await noteAnswer(prisma, channel, isSent)
  if (!isSent) {
    throw new Refusal(409, 'salon-discord')
  }
}
