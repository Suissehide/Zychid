import { randomBytes } from 'node:crypto'

import type { Prisma, Run } from '../../../generated/client'
import { Refusal } from '../errors'
import { aliveIn, current, type RunEvent } from './engine'
import { lockRun, stateOf } from './runs'

type Tx = Prisma.TransactionClient

/** Le champion de chaque run dans la paire, rangé par identifiant de run. */
export type Pair = Record<string, number>

const json = (value: unknown) => value as Prisma.InputJsonValue
export const pairsOf = (soul: { pairs: unknown }) => soul.pairs as Pair[]
const livingIn = (run: Run) => aliveIn(current(stateOf(run)))

export const newSoulCode = () => randomBytes(9).toString('base64url')

/**
 * Toujours pris avant le verrou d'un run : deux partenaires lus en même temps
 * ne se bloquent pas l'un l'autre.
 */
export async function lockSoul(tx: Tx, runId: string) {
  const [soul] = await tx.$queryRaw<{ id: string; code: string | null }[]>`
    SELECT s.id, s.code FROM "SoulLink" s
    JOIN "Run" r ON r."soulLinkId" = s.id
    WHERE r.id = ${runId} FOR UPDATE OF s`
  return soul ?? null
}

/** Le run qui attend un partenaire, verrouillé. */
export async function findSoulHost(tx: Tx, code: string, userId: string) {
  await tx.$queryRaw`SELECT 1 FROM "SoulLink" WHERE code = ${code} FOR UPDATE`
  const soul = await tx.soulLink.findUnique({
    where: { code },
    include: { runs: true },
  })
  const host = soul?.runs[0]
  if (!host) {
    throw new Refusal(410, 'soul-link')
  }
  if (host.userId === userId) {
    throw new Refusal(409, 'soul-link-soi')
  }
  return host
}

/** Le partenaire est là : les deux runs commencent maintenant, champions liés deux à deux. */
export async function joinSoul(tx: Tx, host: Run, guest: Run) {
  const id = host.soulLinkId as string
  await tx.run.update({
    where: { id: guest.id },
    data: { soulLinkId: id, startedAt: new Date() },
  })
  await tx.run.update({
    where: { id: host.id },
    data: { startedAt: new Date() },
  })
  await tx.soulLink.update({ where: { id }, data: { code: null } })
  await pairUp(tx, id)
}

/** Lie les vivants encore seuls de chaque côté, dans l'ordre. */
export async function pairUp(tx: Tx, soulLinkId: string) {
  const soul = await tx.soulLink.findUniqueOrThrow({
    where: { id: soulLinkId },
    include: { runs: true },
  })
  const [a, b] = soul.runs
  if (!(a && b)) {
    return
  }
  const pairs = pairsOf(soul)
  const single = (run: Run) =>
    livingIn(run).filter((id) => pairs.every((pair) => pair[run.id] !== id))
  const others = single(b)
  const fresh = single(a)
    .slice(0, others.length)
    .map((id, index) => ({ [a.id]: id, [b.id]: others[index] as number }))
  if (fresh.length > 0) {
    await tx.soulLink.update({
      where: { id: soulLinkId },
      data: { pairs: json([...pairs, ...fresh]) },
    })
  }
}

/** Ce qu'un run a perdu, son partenaire le perd aussi, à la fin de la même partie. */
export async function shareFate(
  tx: Tx,
  soulLinkId: string,
  runId: string,
  lost: number[],
  endedAt: Date,
) {
  const soul = await tx.soulLink.findUniqueOrThrow({
    where: { id: soulLinkId },
    include: { runs: { where: { id: { not: runId } }, select: { id: true } } },
  })
  const partnerId = soul.runs[0]?.id
  const partner = partnerId ? await lockRun(tx, partnerId) : null
  if (!partner) {
    return
  }
  const living = livingIn(partner)
  const victims = pairsOf(soul)
    .filter((pair) => lost.includes(pair[runId] ?? 0))
    .map((pair) => pair[partner.id] as number)
    .filter((id) => living.includes(id))
  if (victims.length > 0) {
    await bury(tx, partner, victims, endedAt)
  }
  await pairUp(tx, soulLinkId)
}

async function bury(tx: Tx, run: Run, victims: number[], endedAt: Date) {
  const at = endedAt.getTime()
  const before = stateOf(run)
  const moves = victims.map((championId) => ({
    type: 'lose' as const,
    championId,
    at,
  }))
  const state = { ...before, moves: [...before.moves, ...moves] }
  const isOver = current(state).team.length === 0
  await tx.run.update({
    where: { id: run.id },
    data: { state: json(state), endedAt: isOver ? endedAt : null },
  })
  // L'historique raconte la perte avec la dernière partie jouée, s'il y en a une.
  const last = await tx.runGame.findFirst({
    where: { runId: run.id, remake: false },
    orderBy: { number: 'desc' },
  })
  if (last) {
    const events: RunEvent[] = [
      ...(last.events as unknown as RunEvent[]),
      ...victims.map((championId) => ({ type: 'linked' as const, championId })),
      ...(isOver ? [{ type: 'over' as const }] : []),
    ]
    await tx.runGame.update({
      where: { runId_matchId: { runId: run.id, matchId: last.matchId } },
      data: { events: json(events) },
    })
  }
}
