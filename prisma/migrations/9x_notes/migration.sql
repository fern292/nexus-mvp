-- What someone wrote down about a coin, such as why they bought it.
CREATE TABLE "Note" (
    "userId" TEXT NOT NULL,
    "contract" TEXT NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "Note_pkey" PRIMARY KEY ("userId", "contract")
);
ALTER TABLE "Note" ADD CONSTRAINT "Note_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
