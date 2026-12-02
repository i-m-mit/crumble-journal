import { prisma } from '@/lib/prisma';
import { createPurchase } from '@/lib/journal';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { PurchaseForm } from '@/components/purchase-form';
export default async function NewPurchase() {
  const [items, suppliers] = await Promise.all([
    prisma.inventoryItem.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    }),
    prisma.supplier.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    }),
  ]);
  async function save(f: FormData) {
    'use server';
    const pay = Number(f.get('payment') || 0);
    await createPurchase({
      supplierId: f.get('supplierId'),
      date: new Date(String(f.get('date'))),
      notes: f.get('notes') || undefined,
      items: [
        {
          id: f.get('itemId'),
          description: f.get('description'),
          quantity: Number(f.get('quantity')),
          unitPrice: Number(f.get('price')),
        },
      ],
      payments: pay
        ? [
            {
              method: f.get('method'),
              amount: pay,
              reference: f.get('reference') || undefined,
            },
          ]
        : [],
    });
    redirect('/purchases');
  }
  return (
    <>
      <PageHeader
        eyebrow="Expense management"
        title="Record inventory expense"
        description="Capture what you acquired, the rate paid, and how much has been paid to the supplier."
      />
      <PurchaseForm
        suppliers={suppliers.map((supplier) => ({ id: supplier.id, name: supplier.name }))}
        items={items.map((item) => ({ id: item.id, name: item.name, unit: item.unit }))}
        submit={save}
      />
      <p className="mt-3 text-sm text-stone-500">
        Quantity and acquisition rate will appear against the inventory item.
        This does not calculate a stock balance.
      </p>
    </>
  );
}
