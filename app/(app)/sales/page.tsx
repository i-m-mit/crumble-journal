import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Card, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { money, outstanding } from '@/lib/utils';
export default async function Sales() {
  const rows = await prisma.sale.findMany({
    orderBy: { createdAt: 'desc' },
    include: { customer: true, payments: true },
  });
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <PageHeader eyebrow="Sales management" title="Sales journal" description="Review recorded sales, outstanding balances, and their payment status." />
        <Link
          className="rounded bg-amber-700 px-3 py-2 text-sm text-white"
          href="/sales/new"
        >
          New sale
        </Link>
      </div>
      {!rows.length ? <EmptyState title="No sales recorded" description="Start a sale to build your daily sales journal and track any amount still due." action={<Link className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white" href="/sales/new">Record your first sale</Link>} /> : <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Type</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => {
              const paid = x.payments.reduce((a, p) => a + Number(p.amount), 0);
              return (
                <tr className="border-t" key={x.id}>
                  <td className="font-semibold"><Link className="text-amber-800 hover:underline" href={`/sales/${x.id}`}>#{x.number}</Link></td>
                  <td>{x.date.toLocaleDateString()}</td>
                  <td>{x.type}</td>
                  <td>{x.customer?.name || 'Walk-in'}</td>
                  <td>{money(x.total)}</td>
                  <td>{money(outstanding(x.total, paid))}</td>
                  <td><StatusBadge status={x.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>}
    </>
  );
}
