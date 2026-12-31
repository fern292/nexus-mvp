-- Coins that left without being sold for money: paid with, or given away
ALTER TABLE "Purchase" ADD COLUMN "spentAs" TEXT;
