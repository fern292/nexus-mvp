-- CreateTable
CREATE TABLE "QuietAddress" (
    "address" TEXT NOT NULL,
    "until" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuietAddress_pkey" PRIMARY KEY ("address")
);
