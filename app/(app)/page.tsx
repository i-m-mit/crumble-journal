import { prisma } from '@/lib/prisma';
import { Card } from '@/components/ui';
import { money } from '@/lib/utils';
import Link from 'next/link';
export default async function Dashboard() {
  const [sales, purchases, salesPayments, purchasePayments, recentSales, recentPurchases] = await Promise.all([
    prisma.sale.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { total: true },
    }),
    prisma.purchase.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { total: true },
    }),
    prisma.salePayment.aggregate({
      where: { sale: { status: 'ACTIVE' } },
      _sum: { amount: true },
    }),
    prisma.purchasePayment.aggregate({
      where: { purchase: { status: 'ACTIVE' } },
      _sum: { amount: true },
    }),
    prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { payments: true, customer: true },
    }),
    prisma.purchase.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { payments: true, supplier: true },
    }),
  ]);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-amber-700">Business overview</p><h1 className="mt-2 text-3xl font-bold">Dashboard</h1><p className="mt-1 text-stone-600">A clear view of the journal and balances still outstanding.</p></div><div className="flex gap-2"><Link className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700" href="/purchases/new">Record expense</Link><Link className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white" href="/sales/new">New sale</Link></div></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-stone-500">Recorded sales</p>
          <p className="text-2xl font-bold">{money(sales._sum.total || 0)}</p>
        </Card>
        <Card><p className="text-sm text-stone-500">Sales still due</p><p className="text-2xl font-bold">{money(Number(sales._sum.total || 0) - Number(salesPayments._sum.amount || 0))}</p></Card>
        <Card><p className="text-sm text-stone-500">Purchases still due</p><p className="text-2xl font-bold">{money(Number(purchases._sum.total || 0) - Number(purchasePayments._sum.amount || 0))}</p></Card>
        <Card>
          <p className="text-sm text-stone-500">Recorded purchases</p>
          <p className="text-2xl font-bold">
            {money(purchases._sum.total || 0)}
          </p>
        </Card>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Recent sales</h2>
          {recentSales.map((x) => (
            <p className="border-t py-2 text-sm" key={x.id}>
              #{x.number} · {x.customer?.name || 'Walk-in'}{' '}
              <span className="float-right">{money(x.total)}</span>
            </p>
          ))}
          {!recentSales.length && (
            <p className="text-sm text-stone-500">No sales yet.</p>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Recent purchases</h2>
          {recentPurchases.map((x) => (
            <p className="border-t py-2 text-sm" key={x.id}>
              #{x.number} · {x.supplier.name}{' '}
              <span className="float-right">{money(x.total)}</span>
            </p>
          ))}
          {!recentPurchases.length && (
            <p className="text-sm text-stone-500">No purchases yet.</p>
          )}
        </Card>
      </div>
    </>
  );
}
