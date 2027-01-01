import type { Prisma, PrismaClient } from '../../../generated/client'
import { nextReadAt } from '../riot/cooldown'
import { current, type Roulette, type RunState, settingsOf } from './engine'
import { stateOf } from './runs'
import { pairsOf } from './soul'

const ACTIVITY = 8
const player = { select: { id: true, displayName: true, avatarUrl: true } }

export const RUN_INCLUDE = {
  user: player,
  group: { select: { id: true, name: true } },
  games: { orderBy: { endedAt: 'desc' } },
  soulLink: { include: { runs: { include: { user: player } } } },
} satisfies Prisma.RunInclude

type FullRun = Prisma.RunGetPayload<{ include: typeof RUN_INCLUDE }>

/** Le gagnant d'une roulette reste caché tant que le joueur ne l'a pas lancée. */
const toGame = (
  { runId: _, ...game }: FullRun['games'][0],
  { pending }: RunState,
) => {
  const events = game.events as { type: string; championId?: number }[]
  const roulette = game.roulette as Roulette | null
  const winner = roulette?.winner ?? null
  const isSpun = winner !== null && !pending.includes(winner)
  return {
    ...game,
    endedAt: game.endedAt.toISOString(),
    roulette: roulette && {
      candidates: roulette.candidates,
      winner: isSpun ? winner : null,
      isSpun,
    },
    events: isSpun
      ? [...events, { type: 'captured', championId: winner }]
      : events,
  }
}

/** Résumé d'un run pour les cartes et le classement. */
export const toRunCard = (run: FullRun) => {
  const state = current(stateOf(run))
  const last = run.games.find((game) => !game.remake)
  return {
    id: run.id,
    name: run.name,
    player: run.user,
    group: run.group,
    isPublic: run.isPublic,
    startedAt: run.startedAt.toISOString(),
    endedAt: run.endedAt?.toISOString() ?? null,
    team: state.team,
    storage: state.storage,
    fallen: state.fallen,
    wins: state.wins,
    captures: state.captures,
    settings: settingsOf(state),
    isSoul: run.soulLink !== null,
    /** Soul Link : rien ne compte tant que le partenaire n'est pas là. */
    isWaiting: Boolean(run.soulLink?.code),
    games: state.games,
    /** Roulettes gagnées qui attendent d'être lancées. */
    spins: state.pending.length,
    lastGame: last ? toGame(last, state) : null,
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
      .flatMap((run) => {
        const state = current(stateOf(run))
        return run.games
          .filter((game) => !game.remake)
          .slice(0, ACTIVITY)
          .map((game) => ({
            ...toGame(game, state),
            runId: run.id,
            player: run.user.displayName,
          }))
      })
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt))
      .slice(0, ACTIVITY),
  }
}

const isInGroup = async (
  prisma: PrismaClient,
  groupId: string | null,
  userId: string | undefined,
) =>
  Boolean(
    groupId &&
      userId &&
      (await prisma.groupMember.count({ where: { groupId, userId } })),
  )

/** Le lien vu d'un run. Un partenaire privé reste caché à qui ne peut pas voir son run. */
async function toSoul(
  prisma: PrismaClient,
  run: FullRun,
  viewerId: string | undefined,
) {
  if (!run.soulLink) {
    return null
  }
  const partner = run.soulLink.runs.find(({ id }) => id !== run.id)
  const isPair = Boolean(
    viewerId && [run.userId, partner?.userId].includes(viewerId),
  )
  const isVisible =
    partner &&
    (partner.isPublic ||
      isPair ||
      (await isInGroup(prisma, partner.groupId, viewerId)))
  return {
    code: run.userId === viewerId ? run.soulLink.code : null,
    /** Le visiteur est un des deux joueurs liés. */
    isPair,
    partner: isVisible
      ? { runId: partner.id, name: partner.name, player: partner.user }
      : null,
    links: isVisible
      ? pairsOf(run.soulLink).map((pair) => ({
          mine: pair[run.id] as number,
          theirs: pair[partner.id] as number,
        }))
      : [],
  }
}

export async function toRunPage(
  prisma: PrismaClient,
  run: FullRun,
  viewerId: string | undefined,
) {
  const isMember = await isInGroup(prisma, run.groupId, viewerId)
  const ranked =
    run.groupId && isMember
      ? (await groupRuns(prisma, run.groupId, true)).runs
      : []
  const isMine = run.userId === viewerId
  const others = await prisma.run.findMany({
    where: {
      userId: run.userId,
      id: { not: run.id },
      endedAt: { not: null },
      ...(isMine ? {} : { isPublic: true }),
    },
    orderBy: { endedAt: 'desc' },
  })
  const rank = ranked.findIndex((other) => other.id === run.id) + 1
  return {
    ...toRunCard(run),
    group: isMember ? run.group : null,
    isMine,
    soul: await toSoul(prisma, run, viewerId),
    starters: run.starters,
    queues: run.queues,
    captureOn: run.captureOn,
    readAt: run.readAt?.toISOString() ?? null,
    readFailed: run.readFailed,
    nextReadAt: nextReadAt(run.triedAt),
    groupRank: rank || null,
    history: run.games.map((game) => toGame(game, current(stateOf(run)))),
    past: others.map((other) => ({
      id: other.id,
      name: other.name,
      wins: stateOf(other).wins,
      endedAt: other.endedAt?.toISOString() ?? null,
    })),
  }
}
