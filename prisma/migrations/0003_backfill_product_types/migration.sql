-- Existing products predate categories. Assign the default category so every
-- product has one; administrators can change it later from Products.
UPDATE "Product"
SET "productTypeId" = 'product-type-baked-goods'
WHERE "productTypeId" IS NULL;
