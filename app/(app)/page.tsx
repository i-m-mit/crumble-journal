import { prisma } from '@/lib/prisma';
import { Card } from '@/components/ui';
import { money } from '@/lib/utils';
export default async function Dashboard() {
  const [sales, purchases, recentSales, recentPurchases] = await Promise.all([
    prisma.sale.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { total: true },
    }),
    prisma.purchase.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { total: true },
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
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-stone-500">Recorded sales</p>
          <p className="text-2xl font-bold">{money(sales._sum.total || 0)}</p>
        </Card>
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
