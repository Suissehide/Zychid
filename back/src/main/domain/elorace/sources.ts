import type { RiotClient } from '@zychid/riot/client'
import { readResult } from '@zychid/riot/match'
import type { Region } from '@zychid/riot/regions'
import { readTftGame } from '@zychid/riot/tft'

import type { Game, Prisma, RiotAccount } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { type PuuidField, rankIn, withFreshPuuid } from '../riot/accounts'
import type { Rank } from './ranking'

/** Un client par jeu : Riot peut demander une clé pour chacun. */
export type RiotClients = Record<Game, RiotClient>

interface Span {
  accountId: string
  region: Region
  puuid: string
  since: Date
}

/** Ce qui change d'un jeu à l'autre pour lire un compte. */
interface Source {
  field: PuuidField
  readRank: (riot: RiotClient, region: Region, puuid: string) => Promise<Rank>
  lastGame: (
    prisma: PrismaClient,
    accountId: string,
  ) => Promise<{ endedAt: Date } | null>
  /** Les parties pas encore en base, et de quoi les y mettre. */
  readGames: (
    prisma: PrismaClient,
    riot: RiotClient,
    span: Span,
  ) => Promise<{
    count: number
    save: (tx: Prisma.TransactionClient) => Promise<unknown>
  }>
}

const SOLO_QUEUE = 420
export const TFT_QUEUE = 1100
const latest = {
  orderBy: { endedAt: 'desc' },
  select: { endedAt: true },
} as const

const lol: Source = {
  field: 'puuidElorace',
  readRank: async (riot, region, puuid) =>
    rankIn(await riot.leagues(region, puuid), 'RANKED_SOLO_5x5'),
  lastGame: (prisma, accountId) =>
    prisma.rankedGame.findFirst({ where: { accountId }, ...latest }),
  readGames: async (prisma, riot, { accountId, region, puuid, since }) => {
    const ids = await riot.matchIds(region, puuid, SOLO_QUEUE, since)
    const known = await prisma.rankedGame.findMany({
      where: { accountId, matchId: { in: ids } },
      select: { matchId: true },
    })
    const data: Prisma.RankedGameCreateManyInput[] = []
    for (const matchId of without(ids, known)) {
      const match = await riot.match(region, matchId)
      data.push({ accountId, matchId, ...readResult(match, puuid) })
    }
    return {
      count: data.length,
      save: (tx) => tx.rankedGame.createMany({ data, skipDuplicates: true }),
    }
  },
}

/** Parties TFT d'une autre file, pour ne pas les redemander à chaque passage. */
// ponytail: en mémoire, relues une fois après un redémarrage.
const otherQueues = new Set<string>()
const MAX_KEPT = 20_000

const tft: Source = {
  field: 'puuidTft',
  readRank: async (riot, region, puuid) =>
    rankIn(await riot.tftLeagues(region, puuid), 'RANKED_TFT'),
  lastGame: (prisma, accountId) =>
    prisma.tftGame.findFirst({ where: { accountId }, ...latest }),
  readGames: async (prisma, riot, { accountId, region, puuid, since }) => {
    const ids = await riot.tftMatchIds(region, puuid, since)
    const known = await prisma.tftGame.findMany({
      where: { accountId, matchId: { in: ids } },
      select: { matchId: true },
    })
    const data: Prisma.TftGameCreateManyInput[] = []
    for (const matchId of without(ids, known)) {
      if (otherQueues.has(matchId)) {
        continue
      }
      const match = await riot.tftMatch(region, matchId)
      if (match.info.queue_id === TFT_QUEUE) {
        const { traits, units, ...game } = readTftGame(match, puuid)
        data.push({
          accountId,
          matchId,
          ...game,
          traits: traits as unknown as Prisma.InputJsonValue,
          units: units as unknown as Prisma.InputJsonValue,
        })
      } else {
        if (otherQueues.size >= MAX_KEPT) {
          otherQueues.clear()
        }
        otherQueues.add(matchId)
      }
    }
    return {
      count: data.length,
      save: (tx) => tx.tftGame.createMany({ data, skipDuplicates: true }),
    }
  },
}

const without = (ids: string[], known: { matchId: string }[]) => {
  const found = new Set(known.map(({ matchId }) => matchId))
  return ids.filter((id) => !found.has(id))
}

export const SOURCES: Record<Game, Source> = { lol, tft }

export const readGameRank = (
  prisma: PrismaClient,
  clients: RiotClients,
  game: Game,
  account: RiotAccount,
) =>
  withFreshPuuid(
    prisma,
    clients[game],
    account,
    (puuid) =>
      SOURCES[game].readRank(clients[game], account.region as Region, puuid),
    SOURCES[game].field,
  )

/** Rang TFT de mes comptes, et s'ils y ont déjà joué. Sans réponse de Riot, on ne dit rien. */
export async function readTftAccounts(
  prisma: PrismaClient,
  clients: RiotClients | undefined,
  userId: string,
) {
  const accounts = await prisma.riotAccount.findMany({ where: { userId } })
  return Promise.all(
    accounts.map((account) => {
      const { id, region } = account
      const none = { tier: null, division: null, leaguePoints: null }
      const unknown = { id, ...none, hasPlayed: null }
      if (!clients) {
        return unknown
      }
      return withFreshPuuid(
        prisma,
        clients.tft,
        account,
        async (puuid) => {
          const rank = await tft.readRank(clients.tft, region as Region, puuid)
          const games = rank.tier
            ? ['classé']
            : await clients.tft.tftMatchIds(region as Region, puuid)
          return { id, ...rank, hasPlayed: games.length > 0 }
        },
        tft.field,
      ).catch(() => unknown)
    }),
  )
}
