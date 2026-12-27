-- CreateTable
CREATE TABLE "MarketData" (
    "key" TEXT NOT NULL,
    "data" JSONB,
    "fetchedAt" TIMESTAMP(3),
    "startedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketData_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "MarketPick" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contract" TEXT NOT NULL,
    "coinId" TEXT,
    "symbol" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isWatched" BOOLEAN NOT NULL DEFAULT false,
    "isImported" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketPick_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MarketPick_coinId_idx" ON "MarketPick"("coinId");

-- CreateIndex
CREATE UNIQUE INDEX "MarketPick_userId_contract_key" ON "MarketPick"("userId", "contract");

-- AddForeignKey
ALTER TABLE "MarketPick" ADD CONSTRAINT "MarketPick_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
