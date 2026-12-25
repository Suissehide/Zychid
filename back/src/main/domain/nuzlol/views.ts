import type { Prisma, PrismaClient } from '../../../generated/client'
import { stateOf } from './runs'

const ACTIVITY = 8
const player = { select: { id: true, displayName: true, avatarUrl: true } }

export const RUN_INCLUDE = {
  user: player,
  group: { select: { id: true, name: true } },
  games: { orderBy: { endedAt: 'desc' } },
} satisfies Prisma.RunInclude

type FullRun = Prisma.RunGetPayload<{ include: typeof RUN_INCLUDE }>

const toGame = ({ runId: _, ...game }: FullRun['games'][0]) => ({
  ...game,
  endedAt: game.endedAt.toISOString(),
  events: game.events as { type: string; championId?: number }[],
})

/** Résumé d'un run pour les cartes et le classement. */
export const toRunCard = (run: FullRun) => {
  const { team, fallen, wins, captures, games } = stateOf(run)
  const last = run.games.find((game) => !game.remake)
  return {
    id: run.id,
    name: run.name,
    player: run.user,
    group: run.group,
    isPublic: run.isPublic,
    startedAt: run.startedAt.toISOString(),
    endedAt: run.endedAt?.toISOString() ?? null,
    team,
    fallen,
    wins,
    captures,
    games,
    lastGame: last ? toGame(last) : null,
  }
}

export type RunCard = ReturnType<typeof toRunCard>

/** Ordre du classement : victoires, puis captures, puis le run le plus ancien. */
export const byScore = (a: RunCard, b: RunCard) =>
  b.wins - a.wins ||
  b.captures - a.captures ||
  a.startedAt.localeCompare(b.startedAt)

/** Runs qu'un visiteur peut voir dans un groupe : les privés restent aux membres. */
export const groupRuns = async (
  prisma: PrismaClient,
  groupId: string,
  isMember: boolean,
) => {
  const runs = await prisma.run.findMany({
    where: { groupId, ...(isMember ? {} : { isPublic: true }) },
    include: RUN_INCLUDE,
  })
  return {
    runs: runs.map(toRunCard).sort(byScore),
    activity: runs
      .flatMap((run) =>
        run.games
          .filter((game) => !game.remake)
          .slice(0, ACTIVITY)
          .map((game) => ({
            ...toGame(game),
            runId: run.id,
            player: run.user.displayName,
          })),
      )
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt))
      .slice(0, ACTIVITY),
  }
}

export async function toRunPage(
  prisma: PrismaClient,
  run: FullRun,
  viewerId: string | undefined,
) {
  const isMember = Boolean(
    viewerId &&
      run.groupId &&
      (await prisma.groupMember.count({
        where: { groupId: run.groupId, userId: viewerId },
      })),
  )
  const ranked =
    run.groupId && isMember
      ? (await groupRuns(prisma, run.groupId, true)).runs
      : []
  const rank = ranked.findIndex((other) => other.id === run.id) + 1
  return {
    ...toRunCard(run),
    group: isMember ? run.group : null,
    isMine: run.userId === viewerId,
    starters: run.starters,
    queues: run.queues,
    captureOn: run.captureOn,
    readAt: run.readAt?.toISOString() ?? null,
    readFailed: run.readFailed,
    groupRank: rank || null,
    history: run.games.map(toGame),
  }
}
