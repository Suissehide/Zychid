import type { PrismaClient } from '../../infra/orm/prisma'
import type { Channel, Stream, TwitchClient } from '../../infra/twitch/client'

/** Qui est en live, relu chaque minute. En mémoire : un live ne vaut que sur le moment. */
export function createLive(prisma: PrismaClient, client: TwitchClient) {
  let streams = new Map<string, Stream>()
  // Une lecture commencée avant un changement ne l'écrase pas en finissant après.
  let turn = 0

  const channelsToRead = () => {
    const now = new Date()
    return prisma.twitchChannel.findMany({
      where: {
        isShown: true,
        user: {
          participations: {
            some: {
              challenge: { startsAt: { lte: now }, endsAt: { gt: now } },
            },
          },
        },
      },
    })
  }

  return {
    link: client.link,
    /** Le live d'un joueur, seulement s'il streame le jeu demandé. */
    find(userId: string, game: Stream['game']) {
      const stream = streams.get(userId)
      if (stream?.game !== game) {
        return null
      }
      const { login, title, viewers, startedAt, thumbnail } = stream
      return { login, title, viewers, startedAt, thumbnail }
    },
    forget(userId: string) {
      turn += 1
      streams.delete(userId)
    },
    async read() {
      turn += 1
      const mine = turn
      const next = new Map<string, Stream>()
      try {
        const channels = await channelsToRead()
        const found = await client.streams(channels.map(({ id }) => id))
        for (const { id, userId, login } of channels) {
          const stream = found.find(({ channelId }) => channelId === id)
          if (stream) {
            next.set(userId, stream)
          }
          if (stream && stream.login !== login) {
            await prisma.twitchChannel.updateMany({
              where: { id },
              data: { login: stream.login },
            })
          }
        }
      } finally {
        // Si Twitch ne répond pas, personne n'est annoncé en live.
        if (mine === turn) {
          streams = next
        }
      }
    },
  }
}
export type Live = ReturnType<typeof createLive>

/** Relie la chaîne au joueur, ou dit qu'un autre l'a déjà. */
export async function linkChannel(
  prisma: PrismaClient,
  userId: string,
  { id, login }: Channel,
) {
  const owner = await prisma.twitchChannel.findUnique({ where: { id } })
  if (owner && owner.userId !== userId) {
    return false
  }
  await prisma.twitchChannel.upsert({
    where: { userId },
    create: { id, login, userId },
    update: { id, login },
  })
  return true
}
