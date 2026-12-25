import { createChampions } from '@zychid/riot/champions'
import { createRiotClient } from '@zychid/riot/client'

import { loadConfig } from './application/config'
import { syncActiveRuns } from './domain/nuzlol/runs'
import { createOAuthClients } from './infra/oauth/providers'
import { createPrisma } from './infra/orm/prisma'
import { buildServer } from './interfaces/http/server'

const config = loadConfig()
const prisma = createPrisma(config.databaseUrl)
const riot = config.riotKey ? createRiotClient(config.riotKey) : undefined
const app = await buildServer(
  {
    config,
    prisma,
    oauth: createOAuthClients(config.providers),
    champions: createChampions(),
    riot,
  },
  { logger: true },
)

const READ_EVERY_MS = 5 * 60 * 1000
let isReading = false
const readRuns = async () => {
  if (!riot || isReading) {
    return
  }
  isReading = true
  await syncActiveRuns(prisma, riot, (error) => app.log.warn(error))
    .catch((error) => app.log.error(error))
    .finally(() => {
      isReading = false
    })
}
const timer = setInterval(readRuns, READ_EVERY_MS)

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    clearInterval(timer)
    await app.close()
    await prisma.$disconnect()
    process.exit(0)
  })
}

await app.listen({ host: config.host, port: config.port })
readRuns()
