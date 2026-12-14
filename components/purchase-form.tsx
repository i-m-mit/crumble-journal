'use client';

import { useMemo, useState } from 'react';
import { Button, Card, FormField, FormHeading } from '@/components/ui';

type Supplier = { id: string; name: string };
type Item = { id: string; name: string; unit: string };
type PurchaseLine = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export function PurchaseForm({
  suppliers,
  items,
  submit,
}: {
  suppliers: Supplier[];
  items: Item[];
  submit: (formData: FormData) => void;
}) {
  const [lines, setLines] = useState<PurchaseLine[]>([
    { id: '', description: '', quantity: 1, unitPrice: 0 },
  ]);
  const [paidInFull, setPaidInFull] = useState(false);
  const total = useMemo(
    () => lines.reduce(
      (sum, line) => sum + Math.max(0, Number(line.quantity || 0)) * Math.max(0, Number(line.unitPrice || 0)),
      0,
    ),
    [lines],
  );
  const paid = paidInFull ? total : 0;

  function updateLine(index: number, changes: Partial<PurchaseLine>) {
    setLines((current) => current.map((line, lineIndex) =>
      lineIndex === index ? { ...line, ...changes } : line,
    ));
  }

  function selectItem(index: number, itemId: string) {
    const item = items.find((entry) => entry.id === itemId);
    updateLine(index, {
      id: itemId,
      // Prefill a useful journal description but keep it editable for invoice details.
      description: item?.name || '',
    });
  }

  return (
    <form
      action={submit}
      className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]"
    >
      <input type="hidden" name="items" value={JSON.stringify(lines)} />
      <Card>
        <FormHeading
          title="Purchase details"
          description="Add every item from one supplier invoice, then enter the actual quantity and rate for each one."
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
        </div>
        <div className="mt-7 border-t border-stone-200 pt-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-stone-900">Invoice items</h2>
              <p className="text-sm text-stone-600">Add all items from this invoice before recording it.</p>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">{lines.length} {lines.length === 1 ? 'item' : 'items'}</span>
          </div>
          <div className="grid gap-4">
            {lines.map((line, index) => (
              <div key={index} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <strong className="text-sm text-stone-700">Item {index + 1}</strong>
                  {lines.length > 1 && <button type="button" onClick={() => setLines((current) => current.filter((_, lineIndex) => lineIndex !== index))} className="p-0 text-xs font-semibold text-red-600 hover:underline">Remove</button>}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="Inventory item">
                    <select required value={line.id} onChange={(event) => selectItem(index, event.target.value)}>
                      <option value="" disabled>Choose an item</option>
                      {items.map((item) => <option value={item.id} key={item.id}>{item.name} ({item.unit})</option>)}
                    </select>
                  </FormField>
                  <FormField label="Description" hint="Shown in the expense journal">
                    <input required value={line.description} onChange={(event) => updateLine(index, { description: event.target.value })} placeholder="e.g. 25 kg flour bag" />
                  </FormField>
                  <FormField label="Quantity acquired">
                    <input required type="number" min="0.01" step="any" value={line.quantity || ''} onChange={(event) => updateLine(index, { quantity: Number(event.target.value) || 0 })} />
                  </FormField>
                  <FormField label="Acquisition rate per unit">
                    <input required type="number" min="0" step="0.01" inputMode="decimal" value={line.unitPrice || ''} onChange={(event) => updateLine(index, { unitPrice: Number(event.target.value) || 0 })} placeholder="0.00" className="text-right tabular-nums" />
                  </FormField>
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setLines((current) => [...current, { id: '', description: '', quantity: 1, unitPrice: 0 }])} className="mt-4 border border-amber-700 bg-amber-50 text-amber-900 hover:bg-amber-100">+ Add another item</button>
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
