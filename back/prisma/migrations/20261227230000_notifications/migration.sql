-- CreateEnum
CREATE TYPE "NewsKind" AS ENUM ('passed', 'lead', 'accepted', 'declined');

-- CreateEnum
CREATE TYPE "DiscordEvent" AS ENUM ('start', 'lastDay', 'leader', 'result', 'death', 'over', 'capture');

-- AlterTable
ALTER TABLE "Challenge" ADD COLUMN     "leaders" TEXT[],
ADD COLUMN     "standing" JSONB;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "discordMentions" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "homeSeenAt" TIMESTAMP(3),
ADD COLUMN     "newsFrom" TIMESTAMP(3),
ADD COLUMN     "showNews" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "News" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "kind" "NewsKind" NOT NULL,
    "aboutId" TEXT,
    "teamId" TEXT,
    "place" INTEGER,
    "gap" INTEGER,
    "isBack" BOOLEAN NOT NULL DEFAULT false,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "News_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscordChannel" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT,
    "runId" TEXT,
    "webhook" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "timeZone" TEXT NOT NULL,
    "linkedById" TEXT NOT NULL,
    "linkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "failedAt" TIMESTAMP(3),
    "events" "DiscordEvent"[],
    "isQuiet" BOOLEAN NOT NULL DEFAULT true,
    "mentions" BOOLEAN NOT NULL DEFAULT false,
    "sent" TEXT[],
    "announcedLeader" TEXT,
    "leaderAt" TIMESTAMP(3),
    "lastGame" INTEGER NOT NULL DEFAULT 0,
    "captured" INTEGER[],

    CONSTRAINT "DiscordChannel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "News_userId_at_idx" ON "News"("userId", "at");

-- CreateIndex
CREATE INDEX "News_challengeId_idx" ON "News"("challengeId");

-- CreateIndex
CREATE INDEX "News_aboutId_idx" ON "News"("aboutId");

-- CreateIndex
CREATE INDEX "News_teamId_idx" ON "News"("teamId");

-- CreateIndex
CREATE INDEX "News_at_idx" ON "News"("at");

-- CreateIndex
CREATE UNIQUE INDEX "DiscordChannel_challengeId_key" ON "DiscordChannel"("challengeId");

-- CreateIndex
CREATE UNIQUE INDEX "DiscordChannel_runId_key" ON "DiscordChannel"("runId");

-- CreateIndex
CREATE INDEX "DiscordChannel_linkedById_idx" ON "DiscordChannel"("linkedById");

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_aboutId_fkey" FOREIGN KEY ("aboutId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscordChannel" ADD CONSTRAINT "DiscordChannel_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscordChannel" ADD CONSTRAINT "DiscordChannel_runId_fkey" FOREIGN KEY ("runId") REFERENCES "Run"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscordChannel" ADD CONSTRAINT "DiscordChannel_linkedById_fkey" FOREIGN KEY ("linkedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

