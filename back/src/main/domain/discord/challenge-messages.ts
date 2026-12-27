import type { Prisma } from '../../../generated/client'
import type { DiscordMessage } from '../../infra/discord/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { loadUnits, type Unit } from '../elorace/units'
import { challengeInclude } from '../elorace/views'
import { isLastEvening } from './clock'
import { plain, rankName, signed, TEXTS } from './texts'
import type { Announcer, FullChannel } from './tick'

const DAY_MS = 24 * 60 * 60 * 1000
/** Une 1re place disputée ne remplit pas le salon. */
const LEADER_EVERY_MS = 60 * 60 * 1000
const PODIUM = 3
/** Une équipe entière peut être citée, pas tout le défi. */
const MAX_MENTIONS = 15

type FullChallenge = Prisma.ChallengeGetPayload<{
  include: ReturnType<typeof challengeInclude>
}>

/** Les joueurs nommés qui veulent bien être cités, et dont on connaît le compte Discord. */
async function mentionsOf(
  prisma: PrismaClient,
  { mentions }: FullChannel,
  units: Unit[],
) {
  if (!mentions) {
    return []
  }
  const userIds = units.flatMap((unit) => unit.userIds)
  const identities = await prisma.identity.findMany({
    where: {
      provider: 'discord',
      userId: { in: userIds },
      user: { discordMentions: true },
    },
  })
  return userIds
    .flatMap((id) => identities.find(({ userId }) => userId === id) ?? [])
    .map(({ subject }) => subject)
    .filter((subject) => /^\d+$/.test(subject))
    .slice(0, MAX_MENTIONS)
}

/** Le rang, ou les LP gagnés, selon la façon de gagner. */
const scoreOf = (
  { rankBy }: FullChallenge,
  { rank, gain }: Unit,
  { linkedBy: { locale } }: FullChannel,
) =>
  rankBy === 'final'
    ? rank && rankName(locale, rank)
    : gain !== null && `${signed(gain)} LP`

const podiumOf = (
  challenge: FullChallenge,
  channel: FullChannel,
  units: Unit[],
) =>
  units
    .filter(({ place }) => place !== null)
    .slice(0, PODIUM)
    .map((unit) => {
      const score = scoreOf(challenge, unit, channel)
      return `**${unit.place}** ${plain(unit.name)}${score ? `, ${score}` : ''}`
    })
    .join('\n')

/** Les messages d'un défi à envoyer maintenant, chacun une seule fois. */
export async function announceChallenge(
  announcer: Announcer,
  channel: FullChannel,
  challengeId: string,
  now: Date,
) {
  const { prisma } = announcer
  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: challengeInclude(),
  })
  if (!challenge) {
    return
  }
  const { startsAt, endsAt, closedAt } = challenge
  const texts = TEXTS[channel.linkedBy.locale]
  const isRunning = startsAt <= now && now < endsAt
  const units = await loadUnits(prisma, challenge)
  const ranked = units.filter(({ place }) => place !== null)
  const link = (label: string) => ({
    label,
    url: `${channel.origin}/defis/${challenge.id}`,
  })
  const send = async (
    message: Omit<DiscordMessage, 'username'>,
    named: Unit[] = [],
  ) => {
    const mentions = await mentionsOf(prisma, channel, named)
    return announcer.send(channel, {
      link: link(texts.seeChallenge),
      ...message,
      ...(mentions.length > 0 && {
        mentions,
        content: mentions.map((id) => `<@${id}>`).join(' '),
      }),
    })
  }
  const isDue = (event: 'start' | 'lastDay' | 'result', key: string = event) =>
    channel.events.includes(event) && !channel.sent.includes(key)
  const once = async (key: string, isSent: Promise<boolean>) => {
    if (await isSent) {
      await announcer.note(channel, { sent: { push: key } })
    }
  }

  const isJustStarted =
    isRunning &&
    startsAt >= channel.linkedAt &&
    now.getTime() - startsAt.getTime() < DAY_MS
  if (isDue('start') && isJustStarted) {
    const { name, maxGames, teamSize } = challenge
    const isTeamed = teamSize !== null
    await once(
      'start',
      send(
        texts.start({ name, endsAt, maxGames, units: units.length, isTeamed }),
      ),
    )
  }

  if (isRunning) {
    await announceLeader(announcer, channel, challenge, units, now, send)
  }

  // Une fin repoussée mérite un nouveau rappel.
  const lastDay = `lastDay:${endsAt.toISOString()}`
  if (
    isDue('lastDay', lastDay) &&
    isRunning &&
    isLastEvening(now, challenge, channel.timeZone)
  ) {
    const { title, text } = texts.lastDay(challenge.name, endsAt)
    const podium = podiumOf(challenge, channel, units)
    await once(
      lastDay,
      send(
        { title, text: [text, podium].filter(Boolean).join('\n\n') },
        ranked.slice(0, PODIUM),
      ),
    )
  }

  const isJustClosed =
    closedAt &&
    endsAt <= now &&
    closedAt > channel.linkedAt &&
    now.getTime() - closedAt.getTime() < DAY_MS
  if (isDue('result') && isJustClosed) {
    const winners = ranked.filter(({ place }) => place === 1)
    const [winner] = winners
    const { title, text } = texts.result({
      challenge: challenge.name,
      winners: winners.map(({ name }) => name),
      units: units.length,
      gain: winner?.gain ?? null,
      games: winner?.games ?? 0,
    })
    const podium = podiumOf(challenge, channel, units)
    await once(
      'result',
      send(
        {
          title,
          text: [text, podium].filter(Boolean).join('\n\n'),
          image: await announcer.image(winner?.championId),
          link: link(texts.seeResult),
        },
        ranked.slice(0, PODIUM),
      ),
    )
  }
}

/** Un nouveau premier, au plus une fois par heure : c'est le meneur du moment qui compte. */
async function announceLeader(
  announcer: Announcer,
  channel: FullChannel,
  challenge: FullChallenge,
  units: Unit[],
  now: Date,
  send: (
    message: Omit<DiscordMessage, 'username'>,
    named: Unit[],
  ) => Promise<boolean>,
) {
  if (!channel.events.includes('leader') || challenge.standing === null) {
    return
  }
  const leaderId = challenge.leaders.at(-1) ?? ''
  if (channel.announcedLeader === null) {
    await announcer.note(channel, { announcedLeader: leaderId })
    return
  }
  const leader = units.find(({ id, place }) => id === leaderId && place === 1)
  const isTooSoon =
    channel.leaderAt &&
    now.getTime() - channel.leaderAt.getTime() < LEADER_EVERY_MS
  if (!leader || leaderId === channel.announcedLeader || isTooSoon) {
    return
  }
  const second = units.find(({ place }) => place !== null && place > 1)
  const score = scoreOf(challenge, leader, channel)
  const message = TEXTS[channel.linkedBy.locale].leader({
    name: leader.name,
    score: score || '',
    ...(second && {
      second: {
        name: second.name,
        gap: (leader.value ?? 0) - (second.value ?? 0),
      },
    }),
  })
  const isSent = await send(
    { ...message, image: await announcer.image(leader.championId) },
    second ? [leader, second] : [leader],
  )
  if (isSent) {
    await announcer.note(channel, { announcedLeader: leaderId, leaderAt: now })
  }
}
