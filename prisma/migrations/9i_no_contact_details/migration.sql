-- Nexus doesn't keep anything that says who someone is. What was saved is deleted here. The empty
-- columns go in the next release, because the version before this one still reads them.
UPDATE "User" SET "email" = NULL, "emailVerified" = NULL, "name" = NULL, "image" = NULL, "discordWebhookUrl" = NULL
WHERE COALESCE("email", "name", "image", "discordWebhookUrl") IS NOT NULL OR "emailVerified" IS NOT NULL;
DELETE FROM "VerificationToken" WHERE "identifier" LIKE 'email:%';

-- Alerts that went to email or Discord now only show in the app and on devices.
UPDATE "Alert" SET "channel" = 'INAPP' WHERE "channel" <> 'INAPP';
UPDATE "Notification" SET "channel" = 'INAPP', "metadata" = NULL WHERE "channel" <> 'INAPP';
ALTER TABLE "Notification" ALTER COLUMN "channel" SET DEFAULT 'INAPP';
