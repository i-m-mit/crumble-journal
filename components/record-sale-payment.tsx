'use client';

import { FormField, FormHeading } from '@/components/ui';

export function RecordSalePayment({
  outstanding,
  action,
}: {
  outstanding: number;
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="mt-5 border-t border-stone-100 pt-5">
      <FormHeading
        title="Record payment"
        description={`Outstanding balance: ₹${outstanding.toFixed(2)}`}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Amount received">
          <input
            required
            name="amount"
            type="number"
            min="0.01"
            max={outstanding}
            step="0.01"
            placeholder="0.00"
          />
        </FormField>
        <FormField label="Payment method">
          <select name="method" defaultValue="CASH">
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
            <option value="OTHER">Other</option>
          </select>
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Payment reference" hint="Optional">
            <input name="reference" placeholder="Receipt or transaction number" />
          </FormField>
        </div>
      </div>
      <button className="mt-1 bg-amber-700 text-white hover:bg-amber-800">
        Record payment
      </button>
    </form>
  );
}
