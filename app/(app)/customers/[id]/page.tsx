import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Card, PageHeader, StatusBadge } from '@/components/ui';
import { money, outstanding } from '@/lib/utils';

export default async function CustomerAccount({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      sales: {
        where: { type: 'WHOLESALE' },
        orderBy: { date: 'desc' },
        include: { payments: true },
      },
    },
  });
  if (!customer) notFound();

  const activeSales = customer.sales.filter((sale) => sale.status === 'ACTIVE');
  const billed = activeSales.reduce((sum, sale) => sum + Number(sale.total), 0);
  const paid = activeSales.reduce(
    (sum, sale) => sum + sale.payments.reduce((paymentSum, payment) => paymentSum + Number(payment.amount), 0),
    0,
  );

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <PageHeader eyebrow="Wholesale customer account" title={customer.name} description="Wholesale invoices and recorded payments for this store/customer." />
        <Link href="/customers" className="rounded border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700">Back to customers</Link>
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card><p className="text-sm text-stone-500">Wholesale billed</p><p className="mt-1 text-2xl font-bold">{money(billed)}</p></Card>
        <Card><p className="text-sm text-stone-500">Payments received</p><p className="mt-1 text-2xl font-bold">{money(paid)}</p></Card>
        <Card><p className="text-sm text-stone-500">Outstanding balance</p><p className="mt-1 text-2xl font-bold text-amber-800">{money(Math.max(0, billed - paid))}</p></Card>
      </div>
      <Card className="overflow-x-auto">
        <h2 className="mb-4 font-semibold">Wholesale account activity</h2>
        {!customer.sales.length ? <p className="text-sm text-stone-500">No wholesale sales have been recorded for this customer yet.</p> : <table className="w-full text-left text-sm"><thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Paid</th><th>Due</th><th>Status</th></tr></thead><tbody>{customer.sales.map((sale) => {
          const salePaid = sale.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
          const due = sale.status === 'ACTIVE' ? outstanding(sale.total, salePaid) : 0;
          return <tr className="border-t" key={sale.id}><td className="font-semibold"><Link className="text-amber-800 hover:underline" href={`/sales/${sale.id}`}>#{sale.number}</Link></td><td>{sale.date.toLocaleDateString()}</td><td>{money(sale.total)}</td><td>{money(salePaid)}</td><td>{money(due)}</td><td><StatusBadge status={sale.status} /></td></tr>;
        })}</tbody></table>}
      </Card>
    </>
  );
}
