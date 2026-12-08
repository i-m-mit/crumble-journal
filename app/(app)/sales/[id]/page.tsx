import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { cancelJournal, recordSalePayment, updateJournalDetails } from '@/lib/journal';
import { Card, FormField, FormHeading, PageHeader, StatusBadge } from '@/components/ui';
import { CancelJournal } from '@/components/cancel-journal';
import { money, outstanding } from '@/lib/utils';
import { RecordSalePayment } from '@/components/record-sale-payment';

export default async function SaleDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [sale, customers] = await Promise.all([prisma.sale.findUnique({ where: { id }, include: { customer: true, items: true, payments: true } }), prisma.customer.findMany({ where: { active: true }, orderBy: { name: 'asc' } })]);
  if (!sale) notFound();
  const paid = sale.payments.reduce((sum, item) => sum + Number(item.amount), 0);
  async function save(form: FormData) { 'use server'; await updateJournalDetails('sale', id, { date: new Date(String(form.get('date'))), notes: String(form.get('notes') || ''), customerId: String(form.get('customerId') || '') }); redirect(`/sales/${id}`); }
  async function cancel(form: FormData) { 'use server'; await cancelJournal('sale', id, String(form.get('reason'))); redirect('/sales'); }
  async function recordPayment(form: FormData) { 'use server'; await recordSalePayment(id, { amount: form.get('amount'), method: form.get('method'), reference: form.get('reference') }); redirect(`/sales/${id}`); }
  return <>
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4"><PageHeader eyebrow="Sales journal" title={`Sale #${sale.number}`} description={`${sale.type === 'RETAIL' ? 'Retail' : 'Wholesale'} sale recorded on ${sale.date.toLocaleDateString()}`} /><div className="flex items-center gap-3"><StatusBadge status={sale.status} /><Link href="/sales" className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700">Back to sales</Link></div></div>
    <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
      <Card><FormHeading title="Items" description="Line items are retained as recorded to protect the journal audit trail." /><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th>Item</th><th>Quantity</th><th>Rate</th><th>Discount</th><th className="text-right">Line total</th></tr></thead><tbody>{sale.items.map(item => <tr className="border-t border-stone-100" key={item.id}><td>{item.description}</td><td>{Number(item.quantity)}</td><td>{money(item.unitPrice)}</td><td>{money(item.discount)}</td><td className="text-right font-semibold">{money(item.lineTotal)}</td></tr>)}</tbody></table></div></Card>
      <div className="grid h-fit gap-5"><Card><p className="text-sm text-stone-500">Total</p><p className="mt-1 text-3xl font-bold">{money(sale.total)}</p><div className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><p className="text-stone-500">Paid</p><p className="font-semibold">{money(paid)}</p></div><div><p className="text-stone-500">Outstanding</p><p className="font-semibold">{money(outstanding(sale.total, paid))}</p></div></div></Card><Card><h2 className="font-semibold">Payments</h2>{sale.payments.length ? <div className="mt-3 divide-y divide-stone-100">{sale.payments.map(x => <div className="flex justify-between py-2 text-sm" key={x.id}><span>{x.method.replace('_', ' ')}{x.reference && ` · ${x.reference}`}</span><strong>{money(x.amount)}</strong></div>)}</div> : <p className="mt-2 text-sm text-stone-500">No payment recorded.</p>}{sale.status === 'ACTIVE' && outstanding(sale.total, paid) > 0 && <RecordSalePayment outstanding={outstanding(sale.total, paid)} action={recordPayment} />}</Card></div>
    </div>
    <Card className="mt-6 max-w-3xl"><FormHeading title="Record details" description="You can correct the date, customer, or notes. Amounts remain immutable." /><form action={save} className="grid gap-5 md:grid-cols-2"><FormField label="Sale date"><input required name="date" type="date" defaultValue={sale.date.toISOString().slice(0, 10)} /></FormField><FormField label="Customer"><select name="customerId" defaultValue={sale.customerId || ''}><option value="">Walk-in customer</option>{customers.map(x => <option value={x.id} key={x.id}>{x.name}</option>)}</select></FormField><div className="md:col-span-2"><FormField label="Notes"><textarea name="notes" rows={3} defaultValue={sale.notes || ''} /></FormField></div><button className="w-fit bg-stone-900 text-white">Save details</button></form>{sale.status === 'ACTIVE' && <CancelJournal action={cancel} />}{sale.status === 'CANCELLED' && <p className="mt-5 rounded-lg bg-stone-100 p-3 text-sm text-stone-600">Cancelled {sale.cancelledAt?.toLocaleDateString()}: {sale.cancellationReason}</p>}</Card>
  </>;
}
