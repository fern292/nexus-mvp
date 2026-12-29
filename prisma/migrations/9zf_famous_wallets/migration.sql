-- Big moves of well-known wallets, and who wants to hear about whose
CREATE TABLE "FamousMove" (
    "id" TEXT NOT NULL,
    "famousId" TEXT NOT NULL,
    "contract" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "valueUsd" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FamousMove_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "FamousMove_famousId_createdAt_idx" ON "FamousMove"("famousId", "createdAt");

CREATE TABLE "FamousFollow" (
    "userId" TEXT NOT NULL,
    "famousId" TEXT NOT NULL,
    "minUsd" INTEGER NOT NULL,

    CONSTRAINT "FamousFollow_pkey" PRIMARY KEY ("userId","famousId")
);
CREATE INDEX "FamousFollow_famousId_idx" ON "FamousFollow"("famousId");
ALTER TABLE "FamousFollow" ADD CONSTRAINT "FamousFollow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
