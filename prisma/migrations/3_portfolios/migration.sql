-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "portfolioId" TEXT,
ALTER COLUMN "walletId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "PortfolioSnapshot" ADD COLUMN     "portfolioId" TEXT;

-- CreateTable
CREATE TABLE "Portfolio" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isSynced" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Portfolio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_PortfolioToWallet" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PortfolioToWallet_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "Portfolio_userId_idx" ON "Portfolio"("userId");

-- CreateIndex
CREATE INDEX "_PortfolioToWallet_B_index" ON "_PortfolioToWallet"("B");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_portfolioId_contract_key" ON "Asset"("portfolioId", "contract");

-- CreateIndex
CREATE INDEX "PortfolioSnapshot_portfolioId_idx" ON "PortfolioSnapshot"("portfolioId");

-- AddForeignKey
ALTER TABLE "Portfolio" ADD CONSTRAINT "Portfolio_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioSnapshot" ADD CONSTRAINT "PortfolioSnapshot_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PortfolioToWallet" ADD CONSTRAINT "_PortfolioToWallet_A_fkey" FOREIGN KEY ("A") REFERENCES "Portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PortfolioToWallet" ADD CONSTRAINT "_PortfolioToWallet_B_fkey" FOREIGN KEY ("B") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- An asset is read from a wallet or typed into a portfolio, never both or neither.
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_one_source" CHECK (("walletId" IS NULL) <> ("portfolioId" IS NULL));

-- Everything an account tracked so far becomes its first portfolio, synced like before.
INSERT INTO "Portfolio" ("id", "userId", "name", "isSynced", "updatedAt")
SELECT gen_random_uuid()::text, u."id", 'My portfolio',
  EXISTS (SELECT 1 FROM "Wallet" w WHERE w."userId" = u."id"), CURRENT_TIMESTAMP
FROM "User" u;

INSERT INTO "_PortfolioToWallet" ("A", "B")
SELECT p."id", w."id" FROM "Wallet" w JOIN "Portfolio" p ON p."userId" = w."userId";

-- Until now the total and the first portfolio were the same thing, so both keep the history.
INSERT INTO "PortfolioSnapshot" ("id", "userId", "portfolioId", "totalUsd", "data", "createdAt")
SELECT gen_random_uuid()::text, s."userId", p."id", s."totalUsd", s."data", s."createdAt"
FROM "PortfolioSnapshot" s JOIN "Portfolio" p ON p."userId" = s."userId";
