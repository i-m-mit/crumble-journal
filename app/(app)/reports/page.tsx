import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Card } from '@/components/ui';
import { money } from '@/lib/utils';
export default async function Reports() {
  const [s, p] = await Promise.all([
    prisma.sale.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { total: true },
      _count: true,
    }),
    prisma.purchase.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { total: true },
      _count: true,
    }),
  ]);
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Reports</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Sales summary</h2>
          <p className="mt-2 text-2xl">{money(s._sum.total || 0)}</p>
          <p className="text-sm text-stone-500">{s._count} active entries</p>
          <Link
            className="mt-4 inline-block text-amber-800 underline"
            href="/api/export/sales"
          >
            Download CSV
          </Link>
        </Card>
        <Card>
          <h2 className="font-semibold">Purchase summary</h2>
          <p className="mt-2 text-2xl">{money(p._sum.total || 0)}</p>
          <p className="text-sm text-stone-500">{p._count} active entries</p>
          <Link
            className="mt-4 inline-block text-amber-800 underline"
            href="/api/export/purchases"
          >
            Download CSV
          </Link>
        </Card>
      </div>
      <p className="mt-6 text-sm text-stone-500">
        Totals exclude cancelled entries. GST is intentionally not calculated.
      </p>
    </>
  );
}
