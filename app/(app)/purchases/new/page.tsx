import { prisma } from '@/lib/prisma';
import { createPurchase } from '@/lib/journal';
import { redirect } from 'next/navigation';
import {
  Button,
  Card,
  FormField,
  FormHeading,
  PageHeader,
} from '@/components/ui';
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
      <form
        action={save}
        className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]"
      >
        <Card>
          <FormHeading
            title="Purchase details"
            description="Select the supplier and item, then enter the actual quantity and rate from the invoice."
          />
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Supplier">
              <select name="supplierId" required defaultValue="">
                <option value="" disabled>
                  Choose a supplier
                </option>
                {suppliers.map((x) => (
                  <option value={x.id} key={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Expense date">
              <input
                name="date"
                type="date"
                defaultValue={new Date().toISOString().slice(0, 10)}
              />
            </FormField>
            <FormField label="Inventory item">
              <select name="itemId" required defaultValue="">
                <option value="" disabled>
                  Choose an item
                </option>
                {items.map((x) => (
                  <option value={x.id} key={x.id}>
                    {x.name} ({x.unit})
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Description" hint="Shown in the expense journal">
              <input
                name="description"
                required
                placeholder="e.g. 25 kg flour bag"
              />
            </FormField>
            <FormField label="Quantity acquired">
              <input name="quantity" required type="number" defaultValue="1" />
            </FormField>
            <FormField label="Acquisition rate per unit">
              <input
                name="price"
                required
                type="number"
                min="0"
                placeholder="0.00"
              />
            </FormField>
          </div>
        </Card>
        <Card className="h-fit">
          <FormHeading
            title="Payment"
            description="Leave the paid amount as zero when payment is still due."
          />
          <div className="grid gap-5">
            <FormField label="Payment method">
              <select name="method">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="BANK_TRANSFER">Bank transfer</option>
                <option value="OTHER">Other</option>
              </select>
            </FormField>
            <FormField label="Amount paid">
              <input
                name="payment"
                type="number"
                min="0"
                step="1"
                defaultValue="0"
              />
            </FormField>
            <FormField label="Payment reference" hint="Optional">
              <input
                name="reference"
                placeholder="Invoice or transaction number"
              />
            </FormField>
            <FormField label="Notes" hint="Optional">
              <textarea
                name="notes"
                rows={3}
                placeholder="Any additional details"
              />
            </FormField>
            <Button className="w-full">Record inventory expense</Button>
          </div>
        </Card>
      </form>
      <p className="mt-3 text-sm text-stone-500">
        Quantity and acquisition rate will appear against the inventory item.
        This does not calculate a stock balance.
      </p>
    </>
  );
}
