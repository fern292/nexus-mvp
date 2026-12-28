-- What each wallet was worth over time, for a chart of its own.
CREATE TABLE "WalletValue" (
    "id" TEXT NOT NULL,
    "walletId" TEXT NOT NULL,
    "totalUsd" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WalletValue_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WalletValue_walletId_createdAt_idx" ON "WalletValue"("walletId", "createdAt");

ALTER TABLE "WalletValue" ADD CONSTRAINT "WalletValue_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
