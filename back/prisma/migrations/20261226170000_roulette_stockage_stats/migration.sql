ALTER TABLE "Run" ALTER COLUMN "rules" SET DEFAULT 2;

ALTER TABLE "RunGame"
  ADD COLUMN "cs" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "killedBy" INTEGER[],
  ADD COLUMN "team" INTEGER[],
  ADD COLUMN "roulette" JSONB;
ALTER TABLE "RunGame" ALTER COLUMN "cs" DROP DEFAULT;

-- Aucun vrai run avant cette version : les anciens passent aux nouvelles règles.
UPDATE "Run" SET
  "rules" = 2,
  "state" = "state" || '{"storage": [], "pending": [], "moves": [], "roulette": false}';
