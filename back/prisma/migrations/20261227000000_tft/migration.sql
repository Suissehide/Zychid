-- CreateEnum
CREATE TYPE "Game" AS ENUM ('lol', 'tft');

-- AlterTable
ALTER TABLE "Challenge" ADD COLUMN     "game" "Game" NOT NULL DEFAULT 'lol';

-- AlterTable
ALTER TABLE "RankReading" DROP CONSTRAINT "RankReading_pkey",
ADD COLUMN     "game" "Game" NOT NULL DEFAULT 'lol',
ADD CONSTRAINT "RankReading_pkey" PRIMARY KEY ("accountId", "game", "at");

-- AlterTable
ALTER TABLE "RiotAccount" ADD COLUMN     "puuidTft" TEXT;

-- CreateTable
CREATE TABLE "TftGame" (
    "accountId" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "placement" INTEGER NOT NULL,
    "remake" BOOLEAN NOT NULL,
    "level" INTEGER NOT NULL,
    "set" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,
    "traits" JSONB NOT NULL,
    "units" JSONB NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TftGame_pkey" PRIMARY KEY ("accountId","matchId")
);

-- CreateIndex
CREATE INDEX "TftGame_accountId_endedAt_idx" ON "TftGame"("accountId", "endedAt");

-- CreateIndex
CREATE UNIQUE INDEX "RiotAccount_puuidTft_key" ON "RiotAccount"("puuidTft");

-- AddForeignKey
ALTER TABLE "TftGame" ADD CONSTRAINT "TftGame_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "RiotAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

