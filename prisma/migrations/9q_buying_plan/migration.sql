-- Reminders to buy a coin for the same amount every week, two weeks or month.
CREATE TABLE "BuyingPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contract" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "usd" DOUBLE PRECISION NOT NULL,
    "every" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "nextAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BuyingPlan_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "BuyingPlan_userId_idx" ON "BuyingPlan"("userId");
CREATE INDEX "BuyingPlan_nextAt_idx" ON "BuyingPlan"("nextAt");

ALTER TABLE "BuyingPlan" ADD CONSTRAINT "BuyingPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
