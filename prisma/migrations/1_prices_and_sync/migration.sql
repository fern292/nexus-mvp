-- DropIndex
DROP INDEX "Wallet_address_key";

-- DropIndex
DROP INDEX "Wallet_userId_idx";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "discordWebhookUrl" TEXT,
ADD COLUMN     "isDemo" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "signInAddress" TEXT;

-- AlterTable
ALTER TABLE "Wallet" ADD COLUMN     "label" TEXT,
ADD COLUMN     "lastSyncedAt" TIMESTAMP(3),
ADD COLUMN     "syncError" TEXT,
ADD COLUMN     "syncStartedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "change24h" DOUBLE PRECISION,
ADD COLUMN     "priceUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "priceUsd" DOUBLE PRECISION,
ADD COLUMN     "valueUsd" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Alert" ADD COLUMN     "armed" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE UNIQUE INDEX "User_signInAddress_key" ON "User"("signInAddress");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_userId_address_key" ON "Wallet"("userId", "address");

-- Existing accounts keep signing in with the wallet that created them.
UPDATE "User" u
SET "signInAddress" = lower(w."address")
FROM "Wallet" w
WHERE w."userId" = u."id" AND w."isPrimary";
