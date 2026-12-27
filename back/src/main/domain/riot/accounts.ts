import { randomInt } from 'node:crypto'
import { type RiotClient, RiotError } from '@zychid/riot/client'
import type { Region } from '@zychid/riot/regions'
import type { LeagueEntry } from '@zychid/riot/types'

import type { RiotAccount } from '../../../generated/client'
import type { PrismaClient } from '../../infra/orm/prisma'
import { Refusal } from '../errors'
import { isReadable } from './cooldown'

// Icônes de base, que tous les joueurs possèdent.
const BASIC_ICONS = 29
const CLAIM_MS = 15 * 60 * 1000
const MAX_ACCOUNTS = 10

const isMissing = (error: unknown) =>
  error instanceof RiotError && error.status === 404

/** Traduit une panne de Riot en refus lisible par le site. */
export const asRefusal = (error: unknown) =>
  error instanceof RiotError ? new Refusal(503, 'riot') : error

const pickIcon = (current: number) => {
  const icon = randomInt(BASIC_ICONS - 1)
  return icon >= current ? icon + 1 : icon
}

/** Vérification en cours, pour reprendre la page là où elle en était. */
export async function readClaim(prisma: PrismaClient, userId: string) {
  const claim = await prisma.riotClaim.findUnique({ where: { userId } })
  if (!claim) {
    return null
  }
  const { puuid, userId: _, ...visible } = claim
  const taken = await prisma.riotAccount.count({
    where: { puuid, userId: { not: userId } },
  })
  return { ...visible, takenByOther: taken > 0 }
}

export async function claimAccount(
  prisma: PrismaClient,
  riot: RiotClient,
  userId: string,
  target: { gameName: string; tagLine: string; region: Region },
) {
  const { region } = target
  const found = await riot
    .account(region, target.gameName, target.tagLine)
    .then(async (account) => ({
      ...account,
      icon: (await riot.summoner(region, account.puuid)).profileIconId,
    }))
    .catch((error) => {
      throw isMissing(error)
        ? new Refusal(404, 'compte-introuvable')
        : asRefusal(error)
    })

  const owner = await prisma.riotAccount.findUnique({
    where: { puuid: found.puuid },
  })
  if (owner?.userId === userId) {
    throw new Refusal(409, 'deja-lie')
  }
  if ((await prisma.riotAccount.count({ where: { userId } })) >= MAX_ACCOUNTS) {
    throw new Refusal(409, 'trop-de-comptes')
  }
  const data = {
    puuid: found.puuid,
    gameName: found.gameName,
    tagLine: found.tagLine,
    region,
    currentIconId: found.icon,
    iconId: pickIcon(found.icon),
    expiresAt: new Date(Date.now() + CLAIM_MS),
  }
  await prisma.riotClaim.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  })
  return readClaim(prisma, userId)
}

export async function verifyClaim(
  prisma: PrismaClient,
  riot: RiotClient,
  userId: string,
) {
  const claim = await prisma.riotClaim.findUnique({ where: { userId } })
  if (!claim || claim.expiresAt < new Date()) {
    throw new Refusal(410, 'delai')
  }
  const region = claim.region as Region
  const summoner = await riot
    .summoner(region, claim.puuid)
    .catch(async (error) => {
      // Une panne de Riot ne doit pas manger le temps du joueur.
      await prisma.riotClaim.update({
        where: { userId },
        data: { expiresAt: new Date(Date.now() + CLAIM_MS) },
      })
      throw asRefusal(error)
    })
  if (summoner.profileIconId !== claim.iconId) {
    throw new Refusal(409, 'icone')
  }

  const { puuid, gameName, tagLine } = claim
  const account = await prisma.$transaction(async (tx) => {
    const previous = await tx.riotAccount.findUnique({ where: { puuid } })
    if (previous && previous.userId !== userId) {
      // Le compte change de joueur : il ne nourrit plus les runs ni les défis de l'ancien.
      await tx.runAccount.deleteMany({ where: { accountId: previous.id } })
      await tx.challengeAccount.deleteMany({
        where: { accountId: previous.id },
      })
    }
    await tx.riotClaim.delete({ where: { userId } })
    return tx.riotAccount.upsert({
      where: { puuid },
      create: { puuid, gameName, tagLine, region, userId },
      update: { gameName, tagLine, region, userId },
    })
  })
  // Le rang n'est qu'un repère : son absence n'empêche pas la liaison.
  return refreshRank(prisma, riot, account).catch(() => account)
}

/** Le rang dans une file, vide si le compte n'y est pas classé. */
export const rankIn = (leagues: LeagueEntry[], queueType: string) => {
  const found = leagues.find((league) => league.queueType === queueType)
  return {
    tier: found?.tier ?? null,
    division: found?.rank ?? null,
    leaguePoints: found?.leaguePoints ?? null,
  }
}

/** Rang SoloQ actuel, vide si le compte n'est pas classé. */
const readRank = async (riot: RiotClient, region: Region, puuid: string) =>
  rankIn(await riot.leagues(region, puuid), 'RANKED_SOLO_5x5')

const refreshRank = async (
  prisma: PrismaClient,
  riot: RiotClient,
  account: RiotAccount,
) => {
  const rank = await withFreshPuuid(prisma, riot, account, (puuid) =>
    readRank(riot, account.region as Region, puuid),
  )
  return prisma.riotAccount.update({
    where: { id: account.id },
    data: { ...rank, triedAt: new Date() },
  })
}

/** Rangs de mes comptes, à ma demande, sauf ceux lus trop récemment. */
export async function refreshRanks(
  prisma: PrismaClient,
  riot: RiotClient,
  userId: string,
) {
  const now = new Date()
  const accounts = await prisma.riotAccount.updateManyAndReturn({
    where: { userId, OR: isReadable(now) },
    data: { triedAt: now },
  })
  // Un compte illisible n'empêche pas de lire les autres.
  const reads = await Promise.allSettled(
    accounts.map((account) => refreshRank(prisma, riot, account)),
  )
  const failure = reads.find((read) => read.status === 'rejected')
  if (failure) {
    throw asRefusal(failure.reason)
  }
}

export async function removeAccount(
  prisma: PrismaClient,
  userId: string,
  id: string,
) {
  const { count } = await prisma.riotAccount.deleteMany({
    where: {
      id,
      userId,
      runs: { none: { run: { endedAt: null } } },
      challenges: { none: { participant: { challenge: { closedAt: null } } } },
    },
  })
  if (count === 0) {
    throw new Refusal(409, 'compte-engage')
  }
}

/** Riot chiffre le puuid pour chaque clé d'API : une colonne par clé. */
export type PuuidField = 'puuid' | 'puuidElorace' | 'puuidTft'

/** Une clé d'API différente change les puuid : on les relit par Riot ID. */
export async function withFreshPuuid<T>(
  prisma: PrismaClient,
  riot: RiotClient,
  account: {
    id: string
    region: string
    gameName: string
    tagLine: string
  } & { [field in PuuidField]?: string | null },
  read: (puuid: string) => Promise<T>,
  field: PuuidField = 'puuid',
): Promise<T> {
  const known = account[field]
  let failure: unknown
  if (known) {
    try {
      return await read(known)
    } catch (error) {
      if (!(error instanceof RiotError && error.status === 400)) {
        throw error
      }
      failure = error
    }
  }
  const { puuid } = await riot.account(
    account.region as Region,
    account.gameName,
    account.tagLine,
  )
  if (puuid === known) {
    throw failure
  }
  await prisma.riotAccount.update({
    where: { id: account.id },
    data: { [field]: puuid },
  })
  return read(puuid)
}
