-- Staking rewards of a Solana wallet that are written down by themselves. Empty while that is off.
ALTER TABLE "Wallet" ADD COLUMN "rewardsUntil" DATE;
ALTER TABLE "Wallet" ADD COLUMN "rewardsCheckedAt" TIMESTAMP(3);
