'use client';
import { useFieldArray, useForm } from 'react-hook-form';
import { useEffect, useMemo } from 'react';
import { EmptyState } from '@/components/ui';
type Product = {
  id: string;
  name: string;
  retailPrice: string;
  wholesalePrice: string | null;
  imageUrl: string | null;
};
type Customer = { id: string; name: string };
type Values = {
  type: 'RETAIL' | 'WHOLESALE';
  customerId: string;
  date: string;
  discount: number;
  notes: string;
  items: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    discount: number;
  }[];
  payments: {
    method: 'CASH' | 'CARD' | 'UPI' | 'BANK_TRANSFER' | 'OTHER';
    amount: number;
    reference: string;
  }[];
};
export function SaleCart({
  products,
  customers,
  submit,
}: {
  products: Product[];
  customers: Customer[];
  submit: (data: FormData) => void;
}) {
  const { register, control, watch, setValue } = useForm<Values>({
    defaultValues: {
      type: 'RETAIL',
      customerId: '',
      date: new Date().toISOString().slice(0, 10),
      discount: 0,
      notes: '',
      items: [],
      payments: [{ method: 'CASH', amount: 0, reference: '' }],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
    keyName: 'fieldId',
  });
  const type = watch('type'),
    items = watch('items'),
    discount = Number(watch('discount') || 0);
  const total = useMemo(
    () =>
      Math.max(
        0,
        items.reduce(
          (n, x) =>
            n +
            Number(x.quantity || 0) * Number(x.unitPrice || 0) -
            Number(x.discount || 0),
          0,
        ) - discount,
      ),
    [items, discount],
  );
  const paid = Number(watch('payments.0.amount') || 0);
  useEffect(() => {
    fields.forEach((field, index) => {
      const product = products.find((p) => p.id === field.id);
      if (product) setValue(`items.${index}.unitPrice`, Number(type === 'WHOLESALE' && product.wholesalePrice ? product.wholesalePrice : product.retailPrice));
    });
  }, [type, fields, products, setValue]);
  function add(p: Product) {
    const index = fields.findIndex((x) => x.id === p.id);
    if (index > -1) {
      setValue(
        `items.${index}.quantity`,
        Number(items[index]?.quantity || 0) + 1,
      );
      return;
    }
    append({
      id: p.id,
      description: p.name,
      quantity: 1,
      unitPrice: Number(
        type === 'WHOLESALE' && p.wholesalePrice
          ? p.wholesalePrice
          : p.retailPrice,
      ),
      discount: 0,
    });
  }
  return (
    <form
      action={submit}
      className="grid gap-8 2xl:grid-cols-[minmax(0,1fr)_400px]"
    >
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <input
        type="hidden"
        name="payments"
        value={JSON.stringify(watch('payments'))}
      />
      <section>
        <div className="mb-8 flex flex-wrap gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <label>
            Sale type
            <select {...register('type')}>
              <option value="RETAIL">Retail</option>
              <option value="WHOLESALE">Wholesale</option>
            </select>
          </label>
          <label>
            Customer
            <select {...register('customerId')}>
              <option value="">Walk-in customer</option>
              {customers.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sale date
            <input type="date" {...register('date')} />
          </label>
        </div>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Catalogue
            </p>
            <h2 className="text-2xl font-bold">Add items to this sale</h2>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">
            {products.length} products
          </span>
        </div>
        {!products.length ? <EmptyState title="Your catalogue is empty" description="Add products first, then come back here to record a sale." /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => (
            <button
              type="button"
              onClick={() => add(p)}
              className="group overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-amber-400 hover:shadow-lg"
              key={p.id}
            >
              {p.imageUrl ? (
                <img
                  alt=""
                  src={p.imageUrl}
                  className="h-36 w-full object-cover"
                />
              ) : (
                <div className="h-36 bg-gradient-to-br from-amber-100 via-orange-50 to-stone-100" />
              )}
              <span className="block p-4">
                <span className="flex justify-between gap-3 font-semibold">
                  <span>{p.name}</span>
                  <span>
                    ₹
                    {type === 'WHOLESALE' && p.wholesalePrice
                      ? p.wholesalePrice
                      : p.retailPrice}
                  </span>
                </span>
                <span className="mt-3 block rounded-lg bg-stone-900 px-3 py-2 text-center text-sm font-semibold text-white group-hover:bg-amber-700">
                  Add to cart
                </span>
              </span>
            </button>
          ))}
        </div>}
      </section>
      <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-5 shadow-xl 2xl:sticky 2xl:top-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Your cart</h2>
          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-sm font-bold">
            {fields.length}
          </span>
        </div>
        {!fields.length && (
          <div className="rounded-xl bg-stone-50 p-8 text-center text-sm text-stone-500">
            Your cart is empty.
            <br />
            Choose a product to begin.
          </div>
        )}
        <div className="divide-y divide-stone-100">
          {fields.map((f, i) => (
            <div className="py-4" key={f.fieldId}>
              <div className="flex items-start justify-between gap-3">
                <strong>{watch(`items.${i}.description`)}</strong>
                <button
                  type="button"
                  className="p-0 text-xs text-red-600"
                  onClick={() => remove(i)}
                >
                  Remove
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <label className="text-xs text-stone-500">
                  Qty
                  <input
                    type="number"
                    step=".001"
                    {...register(`items.${i}.quantity`, {
                      valueAsNumber: true,
                    })}
                  />
                </label>
                <label className="text-xs text-stone-500">
                  Price
                  <input
                    type="number"
                    step=".01"
                    {...register(`items.${i}.unitPrice`, {
                      valueAsNumber: true,
                    })}
                  />
                </label>
                <label className="text-xs text-stone-500">
                  Off
                  <input
                    type="number"
                    step=".01"
                    {...register(`items.${i}.discount`, {
                      valueAsNumber: true,
                    })}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3">
          <label>
            Order discount
            <input
              type="number"
              step=".01"
              {...register('discount', { valueAsNumber: true })}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Payment method
              <select {...register('payments.0.method')}>
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="BANK_TRANSFER">Bank</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
            <label>
              Amount paid
              <input
                type="number"
                step=".01"
                {...register('payments.0.amount', { valueAsNumber: true })}
              />
            </label>
          </div>
          <label>
            Payment reference
            <input {...register('payments.0.reference')} />
          </label>
          <label>
            Order notes
            <textarea rows={2} {...register('notes')} />
          </label>
        </div>
        <div className="mt-5 flex items-center justify-between rounded-xl bg-stone-900 px-4 py-3 text-white">
          <span className="text-sm">Total due</span>
          <strong className="text-xl">₹{total.toFixed(2)}</strong>
        </div>
        <p className="mt-2 text-right text-sm text-stone-500">{paid >= total ? 'Paid in full' : `Balance due: ₹${(total - paid).toFixed(2)}`}</p>
        <button
          disabled={!fields.length}
          className="mt-3 w-full bg-amber-700 text-white hover:bg-amber-800"
        >
          Record sale
        </button>
      </aside>
    </form>
  );
}
