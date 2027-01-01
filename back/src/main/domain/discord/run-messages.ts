import type { RunGame } from '../../../generated/client'
import {
  aliveIn,
  current,
  type RunEvent,
  type RunState,
} from '../nuzlol/engine'
import { stateOf } from '../nuzlol/runs'
import { TEXTS } from './texts'
import type { Announcer, FullChannel } from './tick'

/** Les champions gagnés à la roulette. Ceux qu'elle cache encore n'y sont pas. */
export const capturedBy = (
  starters: number[],
  { team, storage, fallen }: Pick<RunState, 'team' | 'storage' | 'fallen'>,
) =>
  [...team, ...storage, ...fallen]
    .map(({ championId }) => championId)
    .filter((id) => !starters.includes(id))

/** Les champions tombés avec celui du partenaire. */
export const linkedIn = ({ fallen }: Pick<RunState, 'fallen'>) =>
  fallen.flatMap(({ championId, cause }) =>
    cause === 'linked' ? [championId] : [],
  )

/** Les messages d'un run à envoyer maintenant, partie par partie. */
export async function announceRun(
  announcer: Announcer,
  channel: FullChannel,
  runId: string,
) {
  const { prisma } = announcer
  const run = await prisma.run.findUnique({
    where: { id: runId },
    include: {
      user: true,
      games: {
        where: { number: { gt: channel.lastGame } },
        orderBy: { number: 'asc' },
      },
    },
  })
  if (!run) {
    return
  }
  const state = current(stateOf(run))
  const { locale } = channel.linkedBy
  const texts = TEXTS[locale]
  const player = run.user.displayName
  const link = { label: texts.seeRun, url: `${channel.origin}/runs/${run.id}` }
  const say = async (
    championId: number | undefined,
    text: { title: string; text: string },
  ) =>
    announcer.send(channel, {
      ...text,
      link,
      image: await announcer.image(championId),
    })
  const sayOver = async () => {
    const last = state.fallen.at(-1)?.championId
    const { wins, captures, games } = state
    return say(
      last,
      texts.over({
        run: run.name,
        player,
        wins,
        captures,
        games,
        last: last === undefined ? null : await nameOf(last),
      }),
    )
  }
  /** La dernière mort est venue du partenaire : elle s'annonce après les parties. */
  const endsByLink =
    run.endedAt !== null && state.fallen.at(-1)?.cause === 'linked'
  const nameOf = (id: number) => announcer.championName(id, locale)

  /** Vrai si le message est parti, ou s'il n'y avait rien à dire. */
  const tell = async (game: RunGame) => {
    const events = game.events as unknown as RunEvent[]
    const isOver = events.some(({ type }) => type === 'over')
    if (isOver && !endsByLink && channel.events.includes('over')) {
      return sayOver()
    }
    const died = events.flatMap((event) =>
      event.type === 'died' ? [event.championId] : [],
    )
    if (!channel.events.includes('death')) {
      return true
    }
    const tellDeath = async (id: number) =>
      say(
        id,
        texts.death({
          champion: await nameOf(id),
          player,
          isPlayed: id === game.championId,
          left: game.number === state.games ? aliveIn(state).length : null,
        }),
      )
    // Deux morts d'un coup sont possibles en hardcore.
    for (const id of died) {
      if (!(await tellDeath(id))) {
        return false
      }
    }
    return true
  }

  const tellLinked = async (id: number) => {
    const isLast = endsByLink && id === state.fallen.at(-1)?.championId
    if (isLast && channel.events.includes('over')) {
      return sayOver()
    }
    return (
      !channel.events.includes('death') ||
      say(id, texts.linked(await nameOf(id), player))
    )
  }

  for (const game of run.games) {
    if (!(await tell(game))) {
      return
    }
    await announcer.note(channel, { lastGame: game.number ?? 0 })
  }

  const linked = linkedIn(state).filter(
    (id) => !channel.linkedDeaths.includes(id),
  )
  for (const id of linked) {
    if (!(await tellLinked(id))) {
      return
    }
    await announcer.note(channel, { linkedDeaths: { push: id } })
  }

  const fresh = capturedBy(run.starters, state).filter(
    (id) => !channel.captured.includes(id),
  )
  for (const id of fresh) {
    const isTold =
      !channel.events.includes('capture') ||
      (await say(id, texts.capture(await nameOf(id), player, run.name)))
    if (!isTold) {
      return
    }
    await announcer.note(channel, { captured: { push: id } })
  }
}
