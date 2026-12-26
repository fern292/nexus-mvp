-- AlterTable
ALTER TABLE "User" ADD COLUMN     "arrivalsCheckedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Wallet" ADD COLUMN     "unseen" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "Arrival" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "walletId" TEXT NOT NULL,
    "contract" TEXT NOT NULL,
    "symbol" TEXT,
    "name" TEXT,
    "decimals" INTEGER NOT NULL,
    "amount" TEXT NOT NULL,
    "balance" TEXT NOT NULL,
    "valueUsd" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Arrival_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Arrival_userId_createdAt_idx" ON "Arrival"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Arrival_walletId_contract_idx" ON "Arrival"("walletId", "contract");

-- AddForeignKey
ALTER TABLE "Arrival" ADD CONSTRAINT "Arrival_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Arrival" ADD CONSTRAINT "Arrival_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

