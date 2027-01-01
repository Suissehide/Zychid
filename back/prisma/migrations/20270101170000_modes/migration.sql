-- AlterTable
ALTER TABLE "Group" ADD COLUMN "draw" INTEGER[];

-- AlterTable
ALTER TABLE "DiscordChannel" ADD COLUMN "linkedDeaths" INTEGER[];

-- CreateTable
CREATE TABLE "SoulLink" (
    "id" TEXT NOT NULL,
    "code" TEXT,
    "pairs" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "SoulLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SoulLink_code_key" ON "SoulLink"("code");

-- AlterTable
ALTER TABLE "Run" ADD COLUMN "soulLinkId" TEXT;

-- CreateIndex
CREATE INDEX "Run_soulLinkId_idx" ON "Run"("soulLinkId");

-- AddForeignKey
ALTER TABLE "Run" ADD CONSTRAINT "Run_soulLinkId_fkey" FOREIGN KEY ("soulLinkId") REFERENCES "SoulLink"("id") ON DELETE SET NULL ON UPDATE CASCADE;
