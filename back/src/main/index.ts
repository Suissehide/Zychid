import { loadConfig } from './application/config'
import { createOAuthClients } from './infra/oauth/providers'
import { createPrisma } from './infra/orm/prisma'
import { buildServer } from './interfaces/http/server'

const config = loadConfig()
const prisma = createPrisma(config.databaseUrl)
const app = await buildServer(
  { config, prisma, oauth: createOAuthClients(config.providers) },
  { logger: true },
)

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    await app.close()
    await prisma.$disconnect()
    process.exit(0)
  })
}

await app.listen({ host: config.host, port: config.port })
