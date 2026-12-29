-- An alert two weeks before coins have been kept for more than a year.
ALTER TYPE "AlertType" ADD VALUE 'LONG_TERM';
-- The last day it has looked at, so that nobody hears about the same coins twice.
ALTER TABLE "Alert" ADD COLUMN "watchedUntil" DATE;
