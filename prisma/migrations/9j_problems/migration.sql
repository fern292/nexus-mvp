-- What went wrong in Nexus itself, for its owner. Never who it happened to.
CREATE TABLE "Problem" (
    "key" TEXT NOT NULL,
    "what" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "since" TIMESTAMP(3) NOT NULL,
    "lastAt" TIMESTAMP(3) NOT NULL,
    "toldAt" TIMESTAMP(3),

    CONSTRAINT "Problem_pkey" PRIMARY KEY ("key")
);

-- Emptied by the update before this one, and not read any more by the version that came with it.
ALTER TABLE "User" DROP COLUMN "email", DROP COLUMN "emailVerified", DROP COLUMN "name",
    DROP COLUMN "image", DROP COLUMN "discordWebhookUrl";
ALTER TABLE "Alert" DROP COLUMN "assetId", DROP COLUMN "channel";
ALTER TABLE "Notification" DROP COLUMN "channel";
DROP TYPE "NotificationChannel";
-- Never used: signing in keeps nothing here.
DROP TABLE "Account";
DROP TABLE "Session";
