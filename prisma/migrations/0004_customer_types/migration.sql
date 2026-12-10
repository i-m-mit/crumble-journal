ALTER TABLE "Customer" ADD COLUMN "customerType" TEXT NOT NULL DEFAULT 'RETAIL_CUSTOMER';

-- Existing customers used in wholesale invoices are stores; all other existing
-- customers remain retail customers and can be reclassified from the directory.
UPDATE "Customer"
SET "customerType" = 'WHOLESALE_STORE'
WHERE "id" IN (
  SELECT DISTINCT "customerId"
  FROM "Sale"
  WHERE "type" = 'WHOLESALE' AND "customerId" IS NOT NULL
);
