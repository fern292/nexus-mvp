-- When someone wants to be reminded of a note. Empty again once they were.
ALTER TABLE "Note" ADD COLUMN "remindAt" TIMESTAMP(3);
CREATE INDEX "Note_remindAt_idx" ON "Note"("remindAt");
