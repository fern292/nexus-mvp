-- What was paid as someone typed it, when that wasn't in dollars.
ALTER TABLE "Purchase" ADD COLUMN "paid" DOUBLE PRECISION, ADD COLUMN "currency" TEXT;
