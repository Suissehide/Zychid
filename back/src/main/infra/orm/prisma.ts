import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '../../../generated/client'

export const createPrisma = (connectionString: string) =>
  new PrismaClient({ adapter: new PrismaPg({ connectionString }) })

export type { PrismaClient }
