-- Who has the keys: an exchange, an app of their own or a device of their own. Empty until they say so.
ALTER TABLE "Wallet" ADD COLUMN "keeper" TEXT;
ALTER TABLE "Portfolio" ADD COLUMN "keeper" TEXT;
