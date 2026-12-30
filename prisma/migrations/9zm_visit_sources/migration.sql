-- How many visits each well-known website brought on each day. Nothing about who came.
CREATE TABLE "SourceCount" (
    "day" DATE NOT NULL,
    "source" TEXT NOT NULL,
    "visits" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SourceCount_pkey" PRIMARY KEY ("day", "source")
);
