CREATE TYPE "SaleType" AS ENUM ('RETAIL', 'WHOLESALE');
CREATE TYPE "JournalStatus" AS ENUM ('ACTIVE', 'CANCELLED');
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'CARD', 'UPI', 'BANK_TRANSFER', 'OTHER');
CREATE TABLE "Product" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "sku" TEXT UNIQUE,
  "imageUrl" TEXT,
  "retailPrice" DECIMAL(12, 2) NOT NULL,
  "wholesalePrice" DECIMAL(12, 2),
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "InventoryItem" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "unit" TEXT NOT NULL DEFAULT 'unit',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Customer" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT,
  "phone" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Supplier" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "contactName" TEXT,
  "phone" TEXT,
  "email" TEXT,
  "address" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Sale" (
  "id" TEXT PRIMARY KEY,
  "number" SERIAL NOT NULL UNIQUE,
  "type" "SaleType" NOT NULL,
  "customerId" TEXT,
  "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "subtotal" DECIMAL(12, 2) NOT NULL,
  "discount" DECIMAL(12, 2) NOT NULL DEFAULT 0,
  "total" DECIMAL(12, 2) NOT NULL,
  "status" "JournalStatus" NOT NULL DEFAULT 'ACTIVE',
  "notes" TEXT,
  "cancelledAt" TIMESTAMP(3),
  "cancellationReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE
  SET NULL
);
CREATE TABLE "SaleItem" (
  "id" TEXT PRIMARY KEY,
  "saleId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "quantity" DECIMAL(12, 3) NOT NULL,
  "unitPrice" DECIMAL(12, 2) NOT NULL,
  "discount" DECIMAL(12, 2) NOT NULL DEFAULT 0,
  "lineTotal" DECIMAL(12, 2) NOT NULL,
  FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE CASCADE,
  FOREIGN KEY ("productId") REFERENCES "Product"("id")
);
CREATE TABLE "SalePayment" (
  "id" TEXT PRIMARY KEY,
  "saleId" TEXT NOT NULL,
  "method" "PaymentMethod" NOT NULL,
  "amount" DECIMAL(12, 2) NOT NULL,
  "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reference" TEXT,
  FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE CASCADE
);
CREATE TABLE "Purchase" (
  "id" TEXT PRIMARY KEY,
  "number" SERIAL NOT NULL UNIQUE,
  "supplierId" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "total" DECIMAL(12, 2) NOT NULL,
  "status" "JournalStatus" NOT NULL DEFAULT 'ACTIVE',
  "notes" TEXT,
  "cancelledAt" TIMESTAMP(3),
  "cancellationReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id")
);
CREATE TABLE "PurchaseItem" (
  "id" TEXT PRIMARY KEY,
  "purchaseId" TEXT NOT NULL,
  "inventoryItemId" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "quantity" DECIMAL(12, 3) NOT NULL,
  "unitPrice" DECIMAL(12, 2) NOT NULL,
  "lineTotal" DECIMAL(12, 2) NOT NULL,
  FOREIGN KEY ("purchaseId") REFERENCES "Purchase"("id") ON DELETE CASCADE,
  FOREIGN KEY ("inventoryItemId") REFERENCES "InventoryItem"("id")
);
CREATE TABLE "PurchasePayment" (
  "id" TEXT PRIMARY KEY,
  "purchaseId" TEXT NOT NULL,
  "method" "PaymentMethod" NOT NULL,
  "amount" DECIMAL(12, 2) NOT NULL,
  "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reference" TEXT,
  FOREIGN KEY ("purchaseId") REFERENCES "Purchase"("id") ON DELETE CASCADE
);
CREATE TABLE "AuditLog" (
  "id" TEXT PRIMARY KEY,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "details" JSONB,
  "saleId" TEXT,
  "purchaseId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE
  SET NULL,
    FOREIGN KEY ("purchaseId") REFERENCES "Purchase"("id") ON DELETE
  SET NULL
);