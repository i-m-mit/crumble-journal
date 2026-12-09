'use client';

import { useMemo, useState } from 'react';
import { Button, Card, FormField, FormHeading } from '@/components/ui';

type Supplier = { id: string; name: string };
type Item = { id: string; name: string; unit: string };

export function PurchaseForm({
  suppliers,
  items,
  submit,
}: {
  suppliers: Supplier[];
  items: Item[];
  submit: (formData: FormData) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [rate, setRate] = useState(0);
  const [paidInFull, setPaidInFull] = useState(false);
  const total = useMemo(
    () => Math.max(0, Number(quantity || 0) * Number(rate || 0)),
    [quantity, rate],
  );
  const paid = paidInFull ? total : 0;

  return (
    <form
      action={submit}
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
              <option value="" disabled>Choose a supplier</option>
              {suppliers.map((supplier) => <option value={supplier.id} key={supplier.id}>{supplier.name}</option>)}
            </select>
          </FormField>
          <FormField label="Expense date">
            <input name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
          </FormField>
          <FormField label="Inventory item">
            <select name="itemId" required defaultValue="">
              <option value="" disabled>Choose an item</option>
              {items.map((item) => <option value={item.id} key={item.id}>{item.name} ({item.unit})</option>)}
            </select>
          </FormField>
          <FormField label="Description" hint="Shown in the expense journal">
            <input name="description" required placeholder="e.g. 25 kg flour bag" />
          </FormField>
          <FormField label="Quantity acquired">
            <input name="quantity" required type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value) || 0)} />
          </FormField>
          <FormField label="Acquisition rate per unit">
            <input name="price" required type="number" min="0" step="0.01" inputMode="decimal" value={rate || ''} onChange={(event) => setRate(Number(event.target.value) || 0)} placeholder="0.00" className="text-right tabular-nums" />
          </FormField>
        </div>
      </Card>
      <Card className="h-fit">
        <FormHeading
          title="Payment"
          description="Mark the supplier payment only when this invoice has been settled."
        />
        <input type="hidden" name="payment" value={paid} />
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
          <button
            type="button"
            disabled={!total}
            onClick={() => setPaidInFull((current) => !current)}
            className={paidInFull ? 'border border-emerald-600 bg-emerald-50 text-emerald-800' : 'border border-stone-300 bg-white text-stone-700 hover:border-amber-500 hover:bg-amber-50'}
          >
            {paidInFull ? `Supplier paid in full · ₹${total.toFixed(2)}` : 'Mark supplier as paid in full'}
          </button>
          <div className="flex items-center justify-between rounded-xl bg-stone-900 px-4 py-3 text-white">
            <div><p className="text-sm font-medium">Purchase total</p><p className="mt-0.5 text-xs text-stone-400">{paidInFull ? 'Paid in full' : 'Payment still due'}</p></div>
            <div className="text-right"><strong className="block text-xl tabular-nums">₹{total.toFixed(2)}</strong><span className="text-xs text-stone-400 tabular-nums">{paidInFull ? `Paid: ₹${paid.toFixed(2)}` : `Due: ₹${total.toFixed(2)}`}</span></div>
          </div>
          <FormField label="Payment reference" hint="Optional">
            <input name="reference" placeholder="Invoice or transaction number" />
          </FormField>
          <FormField label="Notes" hint="Optional">
            <textarea name="notes" rows={3} placeholder="Any additional details" />
          </FormField>
          <Button className="w-full">Record inventory expense</Button>
        </div>
      </Card>
    </form>
  );
}
