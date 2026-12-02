import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Card, EmptyState, StatusBadge } from '@/components/ui';
import { money, outstanding } from '@/lib/utils';
export default async function Purchases() {
  const rows = await prisma.purchase.findMany({
    orderBy: { createdAt: 'desc' },
    include: { supplier: true, payments: true },
  });
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Purchase expenses</h1>
          <p className="mt-1 text-stone-600">
            Record the quantity and rate paid when inventory is acquired.
          </p>
        </div>
        <Link
          className="rounded bg-amber-700 px-3 py-2 text-sm text-white"
          href="/purchases/new"
        >
          Record expense
        </Link>
      </div>
      {!rows.length ? <EmptyState title="No expenses recorded" description="Record an inventory expense to begin tracking acquisition costs and supplier balances." action={<Link className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white" href="/purchases/new">Record your first expense</Link>} /> : <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Supplier</th>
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
                  <td className="font-semibold"><Link className="text-amber-800 hover:underline" href={`/purchases/${x.id}`}>#{x.number}</Link></td>
                  <td>{x.date.toLocaleDateString()}</td>
                  <td>{x.supplier.name}</td>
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
