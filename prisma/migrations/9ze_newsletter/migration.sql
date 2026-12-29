-- Who asked for news and when, the newsletters, and who already got which one
ALTER TABLE "User" ADD COLUMN "newsSince" TIMESTAMP(3);

CREATE TABLE "Newsletter" (
    "id" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "Newsletter_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "NewsDelivery" (
    "newsletterId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NewsDelivery_pkey" PRIMARY KEY ("newsletterId","userId")
);
CREATE INDEX "NewsDelivery_userId_idx" ON "NewsDelivery"("userId");
CREATE INDEX "NewsDelivery_sentAt_idx" ON "NewsDelivery"("sentAt");
ALTER TABLE "NewsDelivery" ADD CONSTRAINT "NewsDelivery_newsletterId_fkey" FOREIGN KEY ("newsletterId") REFERENCES "Newsletter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "NewsDelivery" ADD CONSTRAINT "NewsDelivery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
