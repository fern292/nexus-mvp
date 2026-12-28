-- What someone wants all their coins to be worth, by when, and whether they got there.
ALTER TABLE "User" ADD COLUMN "goalUsd" DOUBLE PRECISION,
ADD COLUMN "goalBy" TIMESTAMP(3),
ADD COLUMN "goalReachedAt" TIMESTAMP(3);
