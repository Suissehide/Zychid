// Usage : npm run invite -- [nombre d'inscriptions] [durée en jours]
import { randomBytes } from 'node:crypto'

import { createPrisma } from '../src/main/infra/orm/prisma'

const maxUses = Number(process.argv[2] ?? 1)
const days = Number(process.argv[3] ?? 30)
if (!(Number.isInteger(maxUses) && maxUses > 0 && days > 0)) {
  throw new Error("Usage : npm run invite -- [nombre d'inscriptions] [jours]")
}

const prisma = createPrisma(process.env.DATABASE_URL ?? '')
const { code } = await prisma.invite.create({
  data: {
    code: randomBytes(9).toString('base64url'),
    maxUses,
    expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
  },
})
console.log(`Code : ${code} (${maxUses} inscription(s), ${days} jours)`)
await prisma.$disconnect()
