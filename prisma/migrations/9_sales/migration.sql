-- CreateEnum
CREATE TYPE "TradeKind" AS ENUM ('BUY', 'SELL');

-- AlterTable
ALTER TABLE "Purchase" ADD COLUMN "kind" "TradeKind" NOT NULL DEFAULT 'BUY';
