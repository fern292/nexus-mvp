-- AlterTable
ALTER TABLE "Alert" ADD COLUMN     "contract" TEXT,
ADD COLUMN     "name" TEXT,
ADD COLUMN     "symbol" TEXT;

-- An alert used to point at a holding, and now names its token itself. "assetId" stays for one
-- release, so the version before this one keeps working until the new one has taken over.
UPDATE "Alert" a SET "contract" = s."contract", "name" = s."name", "symbol" = s."symbol"
FROM "Asset" s WHERE a."assetId" = s."id";
