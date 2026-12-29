-- What an alert's price is in. Empty for dollars, as every alert was so far.
ALTER TABLE "Alert" ADD COLUMN "currency" TEXT;
