import { randomInt } from 'node:crypto'
import type { Champions } from '@zychid/riot/champions'
import type { RiotClient } from '@zychid/riot/client'
import { readGame } from '@zychid/riot/match'
import type { Region } from '@zychid/riot/regions'

import type { Prisma } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'
import { withFreshPuuid } from '../riot/accounts'
import { isReadable } from '../riot/cooldown'
import {
  applyGame,
  applyMove,
  current,
  type Move,
  type Roulette,
  type RunState,
  startRun,
  stateAt,
} from './engine'

/** SoloQ, Flex, normale draft. */
export const QUEUES = [420, 440, 400] as const
const MAX_ACTIVE_RUNS = 5
const LONG_GAME_MS = 3 * 60 * 60 * 1000
/** Gestes gardés entre deux parties. */
const MAX_MOVES = 500

const rng = () => randomInt(2 ** 32) / 2 ** 32
const json = (value: unknown) => value as Prisma.InputJsonValue

export const stateOf = (run: { state: unknown }) => run.state as RunState

interface NewRun {
  name: string
  accountIds: string[]
  queues: number[]
  captureOn: 'kills' | 'assists'
  isPublic: boolean
  groupId?: string
}

export async function createRun(
  prisma: PrismaClient,
  champions: Champions,
  userId: string,
  input: NewRun,
) {
  const accountIds = [...new Set(input.accountIds)]
  const [owned, membership, active] = await Promise.all([
    prisma.riotAccount.count({ where: { userId, id: { in: accountIds } } }),
    input.groupId
      ? prisma.groupMember.findUnique({
          where: { groupId_userId: { groupId: input.groupId, userId } },
        })
      : null,
    prisma.run.count({ where: { userId, endedAt: null } }),
  ])
  if (owned !== accountIds.length) {
    throw new Refusal(400, 'compte')
  }
  if (input.groupId && !membership) {
    throw new Refusal(403, 'groupe')
  }
  if (active >= MAX_ACTIVE_RUNS) {
    throw new Refusal(409, 'trop-de-runs')
  }
  const list = await champions().catch(() => {
    throw new Refusal(503, 'riot')
  })
  const state = startRun(
    list.champions.map((champion) => champion.id),
    rng,
  )
  return prisma.run.create({
    data: {
      name: input.name,
      userId,
      groupId: input.groupId,
      isPublic: input.isPublic,
      queues: [...new Set(input.queues)],
      captureOn: input.captureOn,
      state: json(state),
      starters: state.team.map((member) => member.championId),
      accounts: { create: accountIds.map((accountId) => ({ accountId })) },
    },
  })
}

const lockRun = async (tx: Prisma.TransactionClient, id: string) => {
  await tx.$queryRaw`SELECT 1 FROM "Run" WHERE id = ${id} FOR UPDATE`
  return tx.run.findUnique({ where: { id } })
}

const play = async (tx: Prisma.TransactionClient, id: string, move: Move) => {
  const run = await lockRun(tx, id)
  const state = run && !run.endedAt ? stateOf(run) : null
  if (
    !state ||
    state.moves.length >= MAX_MOVES ||
    !applyMove(current(state), move)
  ) {
    throw new Refusal(409, 'geste')
  }
  await tx.run.update({
    where: { id },
    data: { state: json({ ...state, moves: [...state.moves, move] }) },
  })
}

/** Échange deux champions, ou en déplace un vers un slot libre. */
export const swap = (
  prisma: PrismaClient,
  runId: string,
  a: number,
  b: number | null,
) =>
  prisma.$transaction((tx) =>
    play(tx, runId, { type: 'swap', a, b, at: Date.now() }),
  )

/** Le champion, tiré dès la fin de la partie, rejoint le joueur. */
export const spin = (prisma: PrismaClient, runId: string, matchId: string) =>
  prisma.$transaction(async (tx) => {
    const game = await tx.runGame.findUnique({
      where: { runId_matchId: { runId, matchId } },
    })
    const championId = (game?.roulette as Roulette | null)?.winner
    if (!championId) {
      throw new Refusal(409, 'geste')
    }
    await play(tx, runId, { type: 'claim', championId, at: Date.now() })
  })

type Game = ReturnType<typeof readGame> & { matchId: string }

/** Applique une partie une seule fois, même si deux lectures se croisent. */
export function saveGame(prisma: PrismaClient, runId: string, game: Game) {
  return prisma.$transaction(async (tx) => {
    const run = await lockRun(tx, runId)
    const known = await tx.runGame.findUnique({
      where: { runId_matchId: { runId, matchId: game.matchId } },
    })
    if (!run || run.endedAt || known) {
      return
    }
    const before = stateOf(run)
    const { state, events, roulette } = applyGame(
      before,
      game,
      run.captureOn,
      rng,
    )
    const { team } = stateAt(before, game.startedAt)
    await tx.runGame.create({
      data: {
        runId,
        matchId: game.matchId,
        number: game.remake ? null : state.games,
        championId: game.championId,
        win: game.win,
        remake: game.remake,
        ...game.score,
        duration: game.duration,
        endedAt: game.endedAt,
        cs: game.cs,
        killedBy: game.killedBy,
        team: team.map((member) => member.championId),
        events: json(events),
        roulette: roulette ? json(roulette) : undefined,
      },
    })
    await tx.run.update({
      where: { id: runId },
      data: {
        state: json(state),
        endedAt: state.team.length === 0 ? game.endedAt : null,
      },
    })
  })
}

async function readNewGames(
  prisma: PrismaClient,
  riot: RiotClient,
  runId: string,
) {
  const run = await prisma.run.findUniqueOrThrow({
    where: { id: runId },
    include: {
      accounts: { include: { account: true } },
      games: { select: { matchId: true, endedAt: true } },
    },
  })
  const known = new Set(run.games.map((game) => game.matchId))
  const lastEnd = Math.max(0, ...run.games.map((g) => g.endedAt.getTime()))
  const since = new Date(
    Math.max(run.startedAt.getTime(), lastEnd - LONG_GAME_MS),
  )

  const games: Game[] = []
  for (const { account } of run.accounts) {
    const region = account.region as Region
    await withFreshPuuid(prisma, riot, account, async (puuid) => {
      for (const queue of run.queues) {
        const ids = await riot.matchIds(region, puuid, queue, since)
        for (const id of ids.filter((matchId) => !known.has(matchId))) {
          known.add(id)
          const match = await riot.match(region, id)
          if (match.info.gameStartTimestamp >= run.startedAt.getTime()) {
            const timeline = await riot.timeline(region, id)
            games.push({ matchId: id, ...readGame(match, timeline, puuid) })
          }
        }
      }
    })
  }
  // ponytail: une partie finie plus tôt mais publiée plus tard s'applique après les autres.
  return games.sort((a, b) => a.endedAt.getTime() - b.endedAt.getTime())
}

const reading = new Map<string, Promise<void>>()

/** Lit les nouvelles parties d'un run. Une panne de Riot laisse le run en l'état. */
export function syncRun(
  prisma: PrismaClient,
  riot: RiotClient,
  runId: string,
  onError: (error: unknown) => void,
): Promise<void> {
  const current = reading.get(runId)
  if (current) {
    return current
  }
  const work = (async () => {
    const now = new Date()
    try {
      for (const game of await readNewGames(prisma, riot, runId)) {
        await saveGame(prisma, runId, game)
      }
      await prisma.run.updateMany({
        where: { id: runId },
        data: { readAt: now, triedAt: now, readFailed: false },
      })
    } catch (error) {
      onError(error)
      await prisma.run.updateMany({
        where: { id: runId },
        data: { triedAt: now, readFailed: true },
      })
    }
  })().finally(() => reading.delete(runId))
  reading.set(runId, work)
  return work
}

/** À la demande du joueur, sauf si une lecture est trop récente. */
export async function refreshRun(
  prisma: PrismaClient,
  riot: RiotClient,
  id: string,
  onError: (error: unknown) => void,
) {
  const now = new Date()
  const { count } = await prisma.run.updateMany({
    where: { id, endedAt: null, OR: isReadable(now) },
    data: { triedAt: now },
  })
  if (count > 0) {
    await syncRun(prisma, riot, id, onError)
  }
}

export async function syncActiveRuns(
  prisma: PrismaClient,
  riot: RiotClient,
  onError: (error: unknown) => void,
) {
  const runs = await prisma.run.findMany({
    where: { endedAt: null },
    select: { id: true },
    orderBy: { triedAt: { sort: 'asc', nulls: 'first' } },
  })
  for (const { id } of runs) {
    await syncRun(prisma, riot, id, onError)
  }
}
