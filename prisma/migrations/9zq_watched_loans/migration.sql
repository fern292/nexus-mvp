-- Loans against coins, to warn before the lender would sell them
CREATE TABLE "WatchedLoan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contract" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "symbol" TEXT NOT NULL,
    "coins" DOUBLE PRECISION NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "limit" DOUBLE PRECISION NOT NULL,
    "warnAt" DOUBLE PRECISION NOT NULL,
    "stage" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WatchedLoan_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "WatchedLoan_userId_idx" ON "WatchedLoan"("userId");
ALTER TABLE "WatchedLoan" ADD CONSTRAINT "WatchedLoan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
