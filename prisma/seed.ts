import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  await Promise.all(
    ['Baked goods', 'Cakes and pastries', 'Donuts and cupcakes', 'Sweets', 'Namkeen snacks'].map((name) =>
      prisma.productType.upsert({ where: { name }, update: {}, create: { name } }),
    ),
  ]);
  await Promise.all([
    prisma.product.upsert({ where: { name: 'Sourdough Loaf' }, update: {}, create: { name: 'Sourdough Loaf', sku: 'BRD-001', retailPrice: 180, wholesalePrice: 150 } }),
    prisma.product.upsert({ where: { name: 'Butter Croissant' }, update: {}, create: { name: 'Butter Croissant', sku: 'PAS-001', retailPrice: 90, wholesalePrice: 75 } }),
    prisma.inventoryItem.upsert({ where: { name: 'Bread flour' }, update: {}, create: { name: 'Bread flour', unit: 'kg' } }),
    prisma.inventoryItem.upsert({ where: { name: 'Butter' }, update: {}, create: { name: 'Butter', unit: 'kg' } }),
    prisma.supplier.upsert({ where: { name: 'Local Mills' }, update: {}, create: { name: 'Local Mills' } }),
    prisma.supplier.upsert({ where: { name: 'Dairy Direct' }, update: {}, create: { name: 'Dairy Direct' } }),
  ]);
  console.log('Seeded sample masters');
}
main().finally(() => prisma.$disconnect());
