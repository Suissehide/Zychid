-- CreateEnum
CREATE TYPE "RankBy" AS ENUM ('final', 'progress');

-- AlterTable
ALTER TABLE "RiotAccount" ADD COLUMN     "puuidElorace" TEXT;

-- CreateTable
CREATE TABLE "RankedGame" (
    "accountId" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "championId" INTEGER NOT NULL,
    "win" BOOLEAN NOT NULL,
    "remake" BOOLEAN NOT NULL,
    "kills" INTEGER NOT NULL,
    "deaths" INTEGER NOT NULL,
    "assists" INTEGER NOT NULL,
    "cs" INTEGER NOT NULL,
    "vision" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,
    "teamId" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RankedGame_pkey" PRIMARY KEY ("accountId","matchId")
);

-- CreateTable
CREATE TABLE "RankReading" (
    "accountId" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL,
    "tier" TEXT,
    "division" TEXT,
    "leaguePoints" INTEGER,

    CONSTRAINT "RankReading_pkey" PRIMARY KEY ("accountId","at")
);

-- CreateTable
CREATE TABLE "Challenge" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "maxGames" INTEGER NOT NULL,
    "rankBy" "RankBy" NOT NULL,
    "isPublic" BOOLEAN NOT NULL,
    "inviteCode" TEXT NOT NULL,
    "inviteExpiresAt" TIMESTAMP(3) NOT NULL,
    "ownerId" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "triedAt" TIMESTAMP(3),
    "readFailed" BOOLEAN NOT NULL DEFAULT false,
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "Challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Participant" (
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "record" JSONB,

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("challengeId","userId")
);

-- CreateTable
CREATE TABLE "ChallengeAccount" (
    "challengeId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ChallengeAccount_pkey" PRIMARY KEY ("challengeId","accountId")
);

-- CreateTable
CREATE TABLE "Favourite" (
    "userId" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,

    CONSTRAINT "Favourite_pkey" PRIMARY KEY ("userId","challengeId")
);

-- CreateIndex
CREATE INDEX "RankedGame_accountId_endedAt_idx" ON "RankedGame"("accountId", "endedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Challenge_inviteCode_key" ON "Challenge"("inviteCode");

-- CreateIndex
CREATE INDEX "Challenge_ownerId_idx" ON "Challenge"("ownerId");

-- CreateIndex
CREATE INDEX "Challenge_closedAt_idx" ON "Challenge"("closedAt");

-- CreateIndex
CREATE INDEX "Participant_userId_idx" ON "Participant"("userId");

-- CreateIndex
CREATE INDEX "ChallengeAccount_accountId_idx" ON "ChallengeAccount"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "RiotAccount_puuidElorace_key" ON "RiotAccount"("puuidElorace");

-- AddForeignKey
ALTER TABLE "RankedGame" ADD CONSTRAINT "RankedGame_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "RiotAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RankReading" ADD CONSTRAINT "RankReading_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "RiotAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Challenge" ADD CONSTRAINT "Challenge_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Participant" ADD CONSTRAINT "Participant_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Participant" ADD CONSTRAINT "Participant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeAccount" ADD CONSTRAINT "ChallengeAccount_challengeId_userId_fkey" FOREIGN KEY ("challengeId", "userId") REFERENCES "Participant"("challengeId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeAccount" ADD CONSTRAINT "ChallengeAccount_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "RiotAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favourite" ADD CONSTRAINT "Favourite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favourite" ADD CONSTRAINT "Favourite_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

