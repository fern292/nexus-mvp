-- Which account went up in which, so that links in emails sent to the old one still work.
CREATE TABLE "JoinedAccount" (
    "oldId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "JoinedAccount_pkey" PRIMARY KEY ("oldId")
);
CREATE INDEX "JoinedAccount_userId_idx" ON "JoinedAccount"("userId");
ALTER TABLE "JoinedAccount" ADD CONSTRAINT "JoinedAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
