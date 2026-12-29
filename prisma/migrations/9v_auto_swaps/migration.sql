-- Swaps in a wallet that are written down by themselves. Empty while that is off.
ALTER TABLE "Wallet" ADD COLUMN "swapsUntil" DATE;
ALTER TABLE "Wallet" ADD COLUMN "swapsCheckedAt" TIMESTAMP(3);
