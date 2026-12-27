import type { RunGame } from '../../../generated/client'
import { current, type RunEvent, type RunState } from '../nuzlol/engine'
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
  const nameOf = (id: number) => announcer.championName(id, locale)

  /** Vrai si le message est parti, ou s'il n'y avait rien à dire. */
  const tell = async (game: RunGame) => {
    const events = game.events as unknown as RunEvent[]
    const isOver = events.some(({ type }) => type === 'over')
    if (isOver && channel.events.includes('over')) {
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
    const died = events.flatMap((event) =>
      event.type === 'died' ? [event.championId] : [],
    )[0]
    if (died === undefined || !channel.events.includes('death')) {
      return true
    }
    return say(
      died,
      texts.death({
        champion: await nameOf(died),
        player,
        isPlayed: died === game.championId,
        left:
          game.number === state.games
            ? state.team.length + state.storage.length
            : null,
      }),
    )
  }

  for (const game of run.games) {
    if (!(await tell(game))) {
      return
    }
    await announcer.note(channel, { lastGame: game.number ?? 0 })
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
