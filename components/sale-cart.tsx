'use client';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { EmptyState } from '@/components/ui';
import { saleTotal } from '@/lib/utils';
type Product = {
  id: string;
  name: string;
  retailPrice: string;
  wholesalePrice: string | null;
  imageUrl: string | null;
  productTypeId: string | null;
  productTypeName: string | null;
};
type Customer = { id: string; name: string; customerType: 'RETAIL_CUSTOMER' | 'WHOLESALE_STORE' };
type ProductType = { id: string; name: string };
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
  productTypes,
  addCustomer,
  submit,
}: {
  products: Product[];
  customers: Customer[];
  productTypes: ProductType[];
  addCustomer: (data: FormData) => Promise<Customer>;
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
  const type = useWatch({ control, name: 'type' });
  const items = useWatch({ control, name: 'items' }) || [];
  const payments = useWatch({ control, name: 'payments' }) || [];
  const discount = Number(useWatch({ control, name: 'discount' }) || 0);
  const total = useMemo(
    () => saleTotal(items, discount),
    [items, discount],
  );
  const paid = Number(payments[0]?.amount || 0);
  const [paidInFull, setPaidInFull] = useState(false);
  const [selectedProductType, setSelectedProductType] = useState('ALL');
  const [productSearch, setProductSearch] = useState('');
  const [availableCustomers, setAvailableCustomers] = useState(customers);
  const [newCustomerId, setNewCustomerId] = useState('');
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [customerError, setCustomerError] = useState('');
  const [isAddingCustomer, startAddingCustomer] = useTransition();
  const isPaid = total > 0 && paid >= total;
  const saleCustomers = availableCustomers.filter((customer) =>
    type === 'WHOLESALE'
      ? customer.customerType === 'WHOLESALE_STORE'
      : customer.customerType === 'RETAIL_CUSTOMER',
  );
  const matchingProducts = useMemo(() => {
    const query = productSearch.trim().toLocaleLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      [product.name, product.productTypeName]
        .filter(Boolean)
        .some((value) => value!.toLocaleLowerCase().includes(query)),
    );
  }, [productSearch, products]);
  const productSections = useMemo(() => {
    const sections = productTypes.map((productType) => ({
      id: productType.id,
      name: productType.name,
      products: matchingProducts.filter((product) => product.productTypeId === productType.id),
    }));
    const uncategorised = matchingProducts.filter((product) => !product.productTypeId);
    if (uncategorised.length) {
      sections.push({ id: 'OTHER', name: 'Other products', products: uncategorised });
    }
    return sections.filter((section) => section.products.length);
  }, [matchingProducts, productTypes]);
  useEffect(() => {
    fields.forEach((field, index) => {
      const product = products.find((p) => p.id === field.id);
      if (product)
        setValue(
          `items.${index}.unitPrice`,
          Number(
            type === 'WHOLESALE' && product.wholesalePrice
              ? product.wholesalePrice
              : product.retailPrice,
          ),
        );
    });
  }, [type, fields, products, setValue]);
  useEffect(() => {
    if (paidInFull) {
      setValue('payments.0.amount', total, { shouldDirty: true });
    }
  }, [paidInFull, setValue, total]);
  useEffect(() => {
    setValue('customerId', '');
  }, [setValue, type]);
  useEffect(() => {
    if (newCustomerId && availableCustomers.some((customer) => customer.id === newCustomerId)) {
      setValue('customerId', newCustomerId, { shouldDirty: true, shouldValidate: true });
      setNewCustomerId('');
    }
  }, [availableCustomers, newCustomerId, setValue]);
  function updateItem(
    index: number,
    key: 'quantity' | 'unitPrice' | 'discount',
    value: string,
  ) {
    setValue(`items.${index}.${key}`, Number(value) || 0, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }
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
  function createCustomer() {
    const name = newCustomerName.trim();
    if (name.length < 2) {
      setCustomerError('Enter a store/customer name of at least 2 characters.');
      return;
    }
    startAddingCustomer(async () => {
      try {
        const formData = new FormData();
        formData.set('name', name);
        formData.set('customerType', type === 'WHOLESALE' ? 'WHOLESALE_STORE' : 'RETAIL_CUSTOMER');
        const customer = await addCustomer(formData);
        setAvailableCustomers((current) => [...current, customer].sort((a, b) => a.name.localeCompare(b.name)));
        setNewCustomerId(customer.id);
        setNewCustomerName('');
        setCustomerError('');
        setShowCustomerForm(false);
      } catch {
        setCustomerError('Could not add this store/customer. Check that the name is not already in use.');
      }
    });
  }
  function productCard(p: Product) {
    return (
      <button
        type="button"
        onClick={() => add(p)}
        className="group overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-amber-400 hover:shadow-lg"
        key={p.id}
      >
        {p.imageUrl ? (
          <img alt="" src={p.imageUrl} className="h-36 w-full object-cover" />
        ) : (
          <div className="h-36 bg-gradient-to-br from-amber-100 via-orange-50 to-stone-100" />
        )}
        <span className="block p-4">
          <span className="flex justify-between gap-3 font-semibold">
            <span>{p.name}</span>
            <span>₹{type === 'WHOLESALE' && p.wholesalePrice ? p.wholesalePrice : p.retailPrice}</span>
          </span>
          {p.productTypeName && <span className="mt-1 block text-xs text-stone-500">{p.productTypeName}</span>}
          <span className="mt-3 block rounded-lg bg-stone-900 px-3 py-2 text-center text-sm font-semibold text-white group-hover:bg-amber-700">
            Add to cart
          </span>
        </span>
      </button>
    );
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
        value={JSON.stringify(payments)}
      />
      <section>
        <div className="mb-8 grid w-full gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-3">
          <label className="w-full">
            Sale type
            <select {...register('type')}>
              <option value="RETAIL">Retail</option>
              <option value="WHOLESALE">Wholesale</option>
            </select>
          </label>
          <div className="w-full">
            <label>
              {type === 'WHOLESALE' ? 'Store / customer' : 'Customer'}
              <select {...register('customerId')} required={type === 'WHOLESALE'}>
                <option value="">{type === 'WHOLESALE' ? 'Select the store/customer' : 'Walk-in customer'}</option>
                {saleCustomers.map((x) => (
                  <option key={x.id} value={x.id}>{x.name}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => setShowCustomerForm(true)} className="mt-2 p-0 text-sm font-semibold text-amber-800 hover:underline">+ Add {type === 'WHOLESALE' ? 'store/customer' : 'customer'}</button>
          </div>
          <label className="w-full">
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
        <label className="mb-5 block max-w-md text-sm font-medium text-stone-700">
          Search catalogue
          <input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search products or categories" className="mt-1" />
        </label>
        {!products.length ? (
          <EmptyState
            title="Your catalogue is empty"
            description="Add products first, then come back here to record a sale."
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[190px_minmax(0,1fr)]">
            <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-3 lg:sticky lg:top-6">
              <details open>
                <summary className="cursor-pointer px-2 py-1 text-sm font-bold text-stone-800">Browse categories</summary>
                <div className="mt-3 grid gap-1">
                  <button type="button" onClick={() => setSelectedProductType('ALL')} className={selectedProductType === 'ALL' ? 'bg-amber-100 text-amber-950' : 'hover:bg-stone-100'}>
                    All products <span className="float-right text-xs">{products.length}</span>
                  </button>
                  {productSections.map((section) => (
                    <button type="button" key={section.id} onClick={() => setSelectedProductType(section.id)} className={selectedProductType === section.id ? 'bg-amber-100 text-amber-950' : 'hover:bg-stone-100'}>
                      {section.name} <span className="float-right text-xs">{section.products.length}</span>
                    </button>
                  ))}
                </div>
              </details>
            </aside>
            <div className="grid gap-7">
              {productSections
                .filter((section) => selectedProductType === 'ALL' || section.id === selectedProductType)
                .map((section) => (
                  <section key={section.id}>
                    <h3 className="mb-3 text-lg font-bold text-stone-800">{section.name}</h3>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{section.products.map(productCard)}</div>
                  </section>
                ))}
              {!productSections.length && <EmptyState title="No matching products" description="Try a different product or category search." />}
            </div>
          </div>
        )}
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
              <div className="mt-3 grid grid-cols-3 gap-3">
                <label className="text-xs text-stone-500">
                  Qty
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="tabular-nums"
                    value={items[i]?.quantity ?? 0}
                    onChange={(event) =>
                      updateItem(i, 'quantity', event.target.value)
                    }
                  />
                </label>
                <label className="text-xs text-stone-500">
                  Unit price
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    className="text-right tabular-nums"
                    value={items[i]?.unitPrice ?? 0}
                    onChange={(event) =>
                      updateItem(i, 'unitPrice', event.target.value)
                    }
                  />
                </label>
                <label className="text-xs text-stone-500">
                  Discount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    className="text-right tabular-nums"
                    value={items[i]?.discount ?? 0}
                    onChange={(event) =>
                      updateItem(i, 'discount', event.target.value)
                    }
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
              min="0"
              step="0.01"
              inputMode="decimal"
              {...register('discount', { valueAsNumber: true })}
            />
          </label>
          <div className="grid gap-3">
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
            <button
              type="button"
              disabled={!total}
              onClick={() => {
                setPaidInFull((current) => !current);
                if (paidInFull) {
                  setValue('payments.0.amount', 0, { shouldDirty: true });
                }
              }}
              className={paidInFull ? 'border border-emerald-600 bg-emerald-50 text-emerald-800' : 'border border-stone-300 bg-white text-stone-700 hover:border-amber-500 hover:bg-amber-50'}
            >
              {paidInFull
                ? `Customer paid in full · ₹${total.toFixed(2)}`
                : 'Mark customer as paid in full'}
            </button>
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
          <div>
            <p className="text-sm font-medium">Total due</p>
            <p className="mt-0.5 text-xs text-stone-400">
              {isPaid ? 'Paid in full' : 'Balance remaining'}
            </p>
          </div>
          <div className="text-right">
            <strong className="block text-xl tabular-nums">₹{total.toFixed(2)}</strong>
            <span className="text-xs text-stone-400 tabular-nums">
              {isPaid
                ? `Paid: ₹${paid.toFixed(2)}`
                : `Due: ₹${(total - paid).toFixed(2)}`}
            </span>
          </div>
        </div>
        <button
          disabled={!fields.length}
          className="mt-3 w-full bg-amber-700 text-white hover:bg-amber-800"
        >
          Record sale
        </button>
      </aside>
      {showCustomerForm && <div className="fixed inset-0 z-50 grid place-items-center bg-stone-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="add-customer-title">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <h2 id="add-customer-title" className="text-xl font-bold">Add {type === 'WHOLESALE' ? 'store/customer' : 'customer'}</h2>
          <p className="mt-1 text-sm text-stone-600">The new account will be selected for this {type === 'WHOLESALE' ? 'wholesale' : 'retail'} sale.</p>
          <label className="mt-5 grid gap-1 text-sm font-medium text-stone-700">{type === 'WHOLESALE' ? 'Store/customer name' : 'Customer name'}<input autoFocus value={newCustomerName} onChange={(event) => setNewCustomerName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); createCustomer(); } }} placeholder={type === 'WHOLESALE' ? 'e.g. Krishna Bakers' : 'e.g. Priya Shah'} /></label>
          {customerError && <p className="mt-2 text-sm text-red-600">{customerError}</p>}
          <div className="mt-5 flex justify-end gap-3"><button type="button" disabled={isAddingCustomer} onClick={() => { setShowCustomerForm(false); setCustomerError(''); }} className="border border-stone-300 text-stone-700">Cancel</button><button type="button" disabled={isAddingCustomer} onClick={createCustomer} className="bg-amber-700 text-white">{isAddingCustomer ? 'Adding…' : 'Add and select'}</button></div>
        </div>
      </div>}
    </form>
  );
}
