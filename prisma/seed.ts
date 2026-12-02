import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  await prisma.product.createMany({
    data: [
      {
        name: 'Sourdough Loaf',
        sku: 'BRD-001',
        retailPrice: 180,
        wholesalePrice: 150,
      },
      {
        name: 'Butter Croissant',
        sku: 'PAS-001',
        retailPrice: 90,
        wholesalePrice: 75,
      },
    ],
    skipDuplicates: true,
  });
  await prisma.inventoryItem.createMany({
    data: [
      { name: 'Bread flour', unit: 'kg' },
      { name: 'Butter', unit: 'kg' },
    ],
    skipDuplicates: true,
  });
  await prisma.supplier.createMany({
    data: [{ name: 'Local Mills' }, { name: 'Dairy Direct' }],
    skipDuplicates: true,
  });
  console.log('Seeded sample masters');
}
main().finally(() => prisma.$disconnect());
