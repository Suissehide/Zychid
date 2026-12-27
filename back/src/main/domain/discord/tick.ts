import type { Champions } from '@zychid/riot/champions'

import type { Locale, Prisma } from '../../../generated/client'
import type { DiscordClient, DiscordMessage } from '../../infra/discord/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { announceChallenge } from './challenge-messages'
import { noteAnswer } from './channels'
import { isNight } from './clock'
import { announceRun } from './run-messages'
import { usernameOf } from './texts'

const DAY_MS = 24 * 60 * 60 * 1000

const include = {
  linkedBy: { select: { locale: true } },
} satisfies Prisma.DiscordChannelInclude

export type FullChannel = Prisma.DiscordChannelGetPayload<{
  include: typeof include
}>

/** Ce qu'il faut aux messages d'un défi et d'un run. */
export interface Announcer {
  prisma: PrismaClient
  /** Faux si Discord a refusé : rien d'autre ne part vers ce salon. */
  send(
    channel: FullChannel,
    message: Omit<DiscordMessage, 'username'>,
  ): Promise<boolean>
  /** Retient ce qui a été dit, pour ne pas le redire. */
  note(
    channel: FullChannel,
    data: Prisma.DiscordChannelUpdateManyMutationInput,
  ): Promise<unknown>
  image(championId: number | null | undefined): Promise<string | undefined>
  championName(championId: number, locale: Locale): Promise<string>
}

const createAnnouncer = (
  prisma: PrismaClient,
  discord: DiscordClient,
  champions: Champions,
): Announcer => {
  const refused = new Set<string>()
  const find = async (championId: number) => {
    const list = await champions()
    return {
      version: list.version,
      champion: list.champions.find(({ id }) => id === championId),
    }
  }
  return {
    prisma,
    async send(channel, message) {
      if (refused.has(channel.id)) {
        return false
      }
      const isSent = await discord.send(channel.webhook, {
        username: usernameOf(channel),
        ...message,
      })
      if (!isSent) {
        refused.add(channel.id)
        await noteAnswer(prisma, channel, false)
      }
      return isSent
    },
    note: ({ id, webhook }, data) =>
      prisma.discordChannel.updateMany({ where: { id, webhook }, data }),
    async image(championId) {
      if (!championId) {
        return
      }
      // Sans image, le message reste utile.
      const { version, champion } = await find(championId).catch(() => ({
        version: '',
        champion: undefined,
      }))
      return (
        champion &&
        `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${champion.key}.png`
      )
    },
    championName: async (championId, locale) =>
      (await find(championId)).champion?.[locale] ?? '?',
  }
}

/**
 * Envoie ce qui doit partir, chaque minute. Tout se déduit de l'état du défi ou du run :
 * la nuit, rien n'est perdu, le salon reçoit le matin ce qui est encore vrai.
 */
export async function announceAll(
  prisma: PrismaClient,
  discord: DiscordClient,
  champions: Champions,
  onError: (error: unknown) => void,
  now = new Date(),
) {
  const recent = { gt: new Date(now.getTime() - DAY_MS) }
  const channels = await prisma.discordChannel.findMany({
    where: {
      failedAt: null,
      OR: [
        {
          challenge: {
            startsAt: { lte: now },
            OR: [{ closedAt: null }, { closedAt: recent }],
          },
        },
        { run: { OR: [{ endedAt: null }, { endedAt: recent }] } },
      ],
    },
    include,
  })
  const announcer = createAnnouncer(prisma, discord, champions)
  for (const channel of channels) {
    if (channel.isQuiet && isNight(now, channel.timeZone)) {
      continue
    }
    try {
      if (channel.challengeId) {
        await announceChallenge(announcer, channel, channel.challengeId, now)
      } else if (channel.runId) {
        await announceRun(announcer, channel, channel.runId)
      }
    } catch (error) {
      // Réessayé à la minute suivante, sans retenir les autres salons.
      onError(error)
    }
  }
}
