-- The networks besides Ethereum that a wallet has been read on. What is found the first time
-- was there already, so it isn't announced as coins that arrived.
ALTER TABLE "Wallet" ADD COLUMN "networks" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[];
