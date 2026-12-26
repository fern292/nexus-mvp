-- CreateEnum
CREATE TYPE "FeedbackMood" AS ENUM ('GOOD', 'OKAY', 'BAD');

-- CreateTable
CREATE TABLE "SampleWallet" (
    "walletId" TEXT NOT NULL,
    "holdings" JSONB NOT NULL,

    CONSTRAINT "SampleWallet_pkey" PRIMARY KEY ("walletId")
);

-- CreateTable
CREATE TABLE "Feedback" (
    "id" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "mood" "FeedbackMood" NOT NULL,
    "message" TEXT NOT NULL,
    "page" TEXT NOT NULL,
    "isPhone" BOOLEAN NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Feedback_createdAt_idx" ON "Feedback"("createdAt");

-- CreateIndex
CREATE INDEX "Feedback_visitorId_idx" ON "Feedback"("visitorId");

-- AddForeignKey
ALTER TABLE "SampleWallet" ADD CONSTRAINT "SampleWallet_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Demos that are open right now keep what their wallets show.
INSERT INTO "SampleWallet" ("walletId", "holdings")
SELECT w."id", COALESCE(
    (SELECT jsonb_agg(jsonb_build_object(
        'contract', a."contract", 'name', a."name", 'symbol', a."symbol",
        'decimals', a."decimals", 'balance', a."balance"))
     FROM "Asset" a WHERE a."walletId" = w."id"), '[]'::jsonb)
FROM "Wallet" w JOIN "User" u ON u."id" = w."userId"
WHERE u."isDemo";
