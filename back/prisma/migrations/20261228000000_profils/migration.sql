-- CreateEnum
CREATE TYPE "Ladder" AS ENUM ('lol', 'flex', 'tft');

-- AlterTable
-- Les rangs déjà relevés gardent leur file.
ALTER TABLE "RankReading" ALTER COLUMN "game" DROP DEFAULT;
ALTER TABLE "RankReading" ALTER COLUMN "game" TYPE "Ladder" USING "game"::text::"Ladder";
ALTER TABLE "RankReading" ALTER COLUMN "game" SET DEFAULT 'lol';

-- AlterTable
ALTER TABLE "RiotAccount" ADD COLUMN     "isHidden" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "LolMatch" (
    "id" TEXT NOT NULL,
    "queue" INTEGER NOT NULL,
    "remake" BOOLEAN NOT NULL,
    "duration" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3) NOT NULL,
    "players" JSONB NOT NULL,

    CONSTRAINT "LolMatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LolSeat" (
    "accountId" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "seat" INTEGER NOT NULL,

    CONSTRAINT "LolSeat_pkey" PRIMARY KEY ("accountId","matchId")
);

-- CreateTable
CREATE TABLE "Profile" (
    "accountId" TEXT NOT NULL,
    "game" "Game" NOT NULL,
    "readAt" TIMESTAMP(3),
    "triedAt" TIMESTAMP(3),
    "readFailed" BOOLEAN NOT NULL DEFAULT false,
    "done" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "leagues" JSONB,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("accountId","game")
);

-- CreateIndex
CREATE INDEX "LolSeat_matchId_idx" ON "LolSeat"("matchId");

-- AddForeignKey
ALTER TABLE "LolSeat" ADD CONSTRAINT "LolSeat_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "RiotAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LolSeat" ADD CONSTRAINT "LolSeat_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "LolMatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "RiotAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;
