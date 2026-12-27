-- AlterTable
ALTER TABLE "User" ADD COLUMN     "driftCheckedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Target" ADD COLUMN     "isFar" BOOLEAN NOT NULL DEFAULT false;
