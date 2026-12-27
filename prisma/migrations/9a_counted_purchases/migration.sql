-- Named 9a because updates run in alphabetical order, where 10 comes before 2.
-- AlterTable
ALTER TABLE "Purchase" ADD COLUMN "portfolioId" TEXT;

-- CreateIndex
CREATE INDEX "Purchase_portfolioId_idx" ON "Purchase"("portfolioId");

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE SET NULL ON UPDATE CASCADE;
