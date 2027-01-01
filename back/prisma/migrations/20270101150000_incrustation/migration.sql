-- Une clé par ligne déjà là : gen_random_uuid() est recalculé pour chacune.
-- AlterTable
ALTER TABLE "Participant" ADD COLUMN "overlayKey" UUID NOT NULL DEFAULT gen_random_uuid();

-- AlterTable
ALTER TABLE "Run" ADD COLUMN "overlayKey" UUID NOT NULL DEFAULT gen_random_uuid();

-- CreateIndex
CREATE UNIQUE INDEX "Participant_overlayKey_key" ON "Participant"("overlayKey");

-- CreateIndex
CREATE UNIQUE INDEX "Run_overlayKey_key" ON "Run"("overlayKey");
