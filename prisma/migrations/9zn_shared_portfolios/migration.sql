-- Links that show how a portfolio is divided, in percent only. No portfolio stands for all of them.
CREATE TABLE "PortfolioShare" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "portfolioId" TEXT,
    "linkKey" TEXT NOT NULL,
    "showsGain" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortfolioShare_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PortfolioShare_linkKey_key" ON "PortfolioShare"("linkKey");
CREATE UNIQUE INDEX "PortfolioShare_portfolioId_key" ON "PortfolioShare"("portfolioId");
CREATE INDEX "PortfolioShare_userId_idx" ON "PortfolioShare"("userId");
ALTER TABLE "PortfolioShare" ADD CONSTRAINT "PortfolioShare_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PortfolioShare" ADD CONSTRAINT "PortfolioShare_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
