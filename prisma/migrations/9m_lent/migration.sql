-- Where a coin is lent out, such as "Aave". Null for coins that are simply in the wallet.
ALTER TABLE "Asset" ADD COLUMN "lentOn" TEXT;
