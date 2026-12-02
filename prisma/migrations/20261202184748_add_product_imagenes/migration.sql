-- AlterTable
ALTER TABLE "Product" ADD COLUMN "imagenes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Backfill existing single images into the array
UPDATE "Product"
SET "imagenes" = ARRAY["imagen"]
WHERE "imagen" IS NOT NULL
  AND "imagen" <> ''
  AND cardinality("imagenes") = 0;
