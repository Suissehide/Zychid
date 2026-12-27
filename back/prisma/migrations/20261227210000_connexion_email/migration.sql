-- AlterEnum
ALTER TYPE "Provider" ADD VALUE 'email';

-- AlterTable
ALTER TABLE "Identity" ADD COLUMN     "passwordHash" TEXT,
ADD COLUMN     "resetExpiresAt" TIMESTAMP(3),
ADD COLUMN     "resetHash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Identity_resetHash_key" ON "Identity"("resetHash");
