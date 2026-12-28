-- The language of whoever uses the device, for the notifications that are sent to it.
ALTER TABLE "PushDevice" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'en';
