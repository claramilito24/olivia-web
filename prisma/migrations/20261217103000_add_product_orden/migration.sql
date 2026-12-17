-- AlterTable
ALTER TABLE "Product" ADD COLUMN "orden" INTEGER NOT NULL DEFAULT 0;

-- Keep current storefront order (newest first) as the starting manual order
WITH ranked AS (
  SELECT id, (ROW_NUMBER() OVER (ORDER BY "createdAt" DESC) - 1) AS n
  FROM "Product"
)
UPDATE "Product" AS p
SET "orden" = ranked.n
FROM ranked
WHERE p.id = ranked.id;

CREATE INDEX "Product_orden_idx" ON "Product"("orden");
