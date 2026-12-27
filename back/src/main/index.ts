import { createChampions, createItems } from '@zychid/riot/champions'
import { createRiotClient } from '@zychid/riot/client'
import { createTftSet } from '@zychid/riot/tft'

import { loadConfig } from './application/config'
import { announceAll } from './domain/discord/tick'
import { createLive } from './domain/elorace/live'
import { createProfiles } from './domain/elorace/profiles'
import { syncOpenChallenges } from './domain/elorace/sync'
import { syncActiveRuns } from './domain/nuzlol/runs'
import { createDiscord } from './infra/discord/client'
import { createDemoDiscord } from './infra/discord/demo'
import { createMailer } from './infra/mail/mailer'
import { createOAuthClients } from './infra/oauth/providers'
import { createPrisma } from './infra/orm/prisma'
import { createTwitch } from './infra/twitch/client'
import { createDemoTwitch } from './infra/twitch/demo'
import { buildServer } from './interfaces/http/server'

const config = loadConfig()
const prisma = createPrisma(config.databaseUrl)
const client = (key: string) => (key ? createRiotClient(key) : undefined)
const nuzlolKey = client(config.riotKey)
const eloraceKey = client(config.riotKeyElorace)
// Riot demande une clé par site ; en développement, une seule sert aux deux.
const riot = nuzlolKey ?? eloraceKey
const lol = eloraceKey ?? nuzlolKey
const riotElorace = lol && { lol, tft: client(config.riotKeyTft) ?? lol }
const createClient = () => {
  if (config.twitch) {
    return createTwitch(config.twitch)
  }
  return config.devLogin ? createDemoTwitch() : undefined
}
const twitch = createClient()
const live = twitch && createLive(prisma, twitch)
const realDiscord = createDiscord()
const discord = config.devLogin ? createDemoDiscord(realDiscord) : realDiscord
const champions = createChampions()
const profiles = createProfiles(prisma, riotElorace, (error) =>
  app.log.warn(error),
)
const app = await buildServer(
  {
    config,
    prisma,
    oauth: createOAuthClients(config.providers),
    sendMail: config.mail && createMailer(config.mail),
    discord,
    champions,
    tft: createTftSet(),
    items: createItems(),
    profiles,
    riot,
    riotElorace,
    live,
  },
  { logger: true },
)

const READ_EVERY_MS = 5 * 60 * 1000
let isReading = false
const readGames = async () => {
  if (!riot || !riotElorace || isReading) {
    return
  }
  isReading = true
  const warn = (error: unknown) => app.log.warn(error)
  const fail = (error: unknown) => app.log.error(error)
  // Un site en panne ne retient pas l'autre.
  await Promise.all([
    syncActiveRuns(prisma, riot, warn).catch(fail),
    syncOpenChallenges(prisma, riotElorace, warn).catch(fail),
  ])
  isReading = false
}
const timer = setInterval(readGames, READ_EVERY_MS)

const LIVE_EVERY_MS = 60 * 1000
const readLive = () => live?.read().catch((error) => app.log.warn(error))
const liveTimer = setInterval(readLive, LIVE_EVERY_MS)

const ANNOUNCE_EVERY_MS = 60 * 1000
let isAnnouncing = false
const announce = async () => {
  // Un envoi lent ne doit pas partir deux fois.
  if (isAnnouncing) {
    return
  }
  isAnnouncing = true
  const warn = (error: unknown) => app.log.warn(error)
  await announceAll(prisma, discord, champions, warn).catch(warn)
  isAnnouncing = false
}
const announceTimer = setInterval(announce, ANNOUNCE_EVERY_MS)
// Moins d'une partie : Riot ne donne pas les anciens LP, un relevé manqué est perdu.
const PROFILES_EVERY_MS = 20 * 60 * 1000
let isReadingProfiles = false
const readProfiles = async () => {
  if (isReadingProfiles) {
    return
  }
  isReadingProfiles = true
  await profiles.readAll().catch((error) => app.log.error(error))
  isReadingProfiles = false
}
const profilesTimer = setInterval(readProfiles, PROFILES_EVERY_MS)

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    clearInterval(timer)
    clearInterval(liveTimer)
    clearInterval(announceTimer)
    clearInterval(profilesTimer)
    await app.close()
    await prisma.$disconnect()
    process.exit(0)
  })
}

await app.listen({ host: config.host, port: config.port })
readGames()
readLive()
readProfiles()
