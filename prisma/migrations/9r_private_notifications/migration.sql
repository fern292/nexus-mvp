-- Whether a device's notifications say how much someone has. Not by default: a lock screen is
-- there for everyone to read.
ALTER TABLE "PushDevice" ADD COLUMN "showsAmounts" BOOLEAN NOT NULL DEFAULT false;
