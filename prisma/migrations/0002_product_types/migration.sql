CREATE TABLE "ProductType" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "ProductType_name_key" ON "ProductType"("name");

INSERT INTO "ProductType" ("id", "name") VALUES
    ('product-type-baked-goods', 'Baked goods'),
    ('product-type-cakes-pastries', 'Cakes and pastries'),
    ('product-type-donuts-cupcakes', 'Donuts and cupcakes'),
    ('product-type-sweets', 'Sweets'),
    ('product-type-namkeen-snacks', 'Namkeen snacks');

PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "sku" TEXT,
    "imageUrl" TEXT,
    "retailPrice" DECIMAL NOT NULL,
    "wholesalePrice" DECIMAL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "productTypeId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_productTypeId_fkey" FOREIGN KEY ("productTypeId") REFERENCES "ProductType" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("active", "createdAt", "id", "imageUrl", "name", "retailPrice", "sku", "updatedAt", "wholesalePrice") SELECT "active", "createdAt", "id", "imageUrl", "name", "retailPrice", "sku", "updatedAt", "wholesalePrice" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_name_key" ON "Product"("name");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
