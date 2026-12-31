-- Prices at which someone wants to sell some of a coin
CREATE TABLE "SellStep" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contract" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "symbol" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "toldAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SellStep_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SellStep_userId_idx" ON "SellStep"("userId");
CREATE INDEX "SellStep_toldAt_idx" ON "SellStep"("toldAt");
ALTER TABLE "SellStep" ADD CONSTRAINT "SellStep_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
