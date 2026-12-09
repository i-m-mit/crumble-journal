import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Card, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { money, outstanding } from '@/lib/utils';
type DateParams = { from?: string; to?: string; q?: string };
function validDate(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}
export default async function Purchases({ searchParams }: { searchParams: Promise<DateParams> }) {
  const params = await searchParams;
  const from = validDate(params.from);
  const to = validDate(params.to);
  const q = params.q?.trim() || '';
  const number = /^\d+$/.test(q) ? Number(q) : undefined;
  const date = {
    ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}),
    ...(to ? { lt: new Date(new Date(`${to}T00:00:00.000Z`).getTime() + 86_400_000) } : {}),
  };
  const rows = await prisma.purchase.findMany({
    orderBy: { createdAt: 'desc' },
    include: { supplier: true, payments: true },
    where: Object.keys(date).length || q ? { ...(Object.keys(date).length ? { date } : {}), ...(q ? { OR: [{ supplier: { name: { contains: q } } }, { notes: { contains: q } }, ...(number !== undefined ? [{ number }] : [])] } : {}) } : undefined,
  });
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <PageHeader eyebrow="Expense management" title="Purchase expenses" description="Record acquisition costs and keep an eye on supplier balances." />
        <Link
          className="rounded bg-amber-700 px-3 py-2 text-sm text-white"
          href="/purchases/new"
        >
          Record expense
        </Link>
      </div>
      <Card className="mb-5">
        <form className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-medium text-stone-700">Search<input name="q" defaultValue={q} placeholder="Number, supplier, or notes" /></label>
          <label className="grid gap-1 text-sm font-medium text-stone-700">From<input name="from" type="date" defaultValue={from} /></label>
          <label className="grid gap-1 text-sm font-medium text-stone-700">To<input name="to" type="date" defaultValue={to} /></label>
          <button className="rounded bg-stone-800 px-3 py-2 text-sm text-white">Filter dates</button>
          {(from || to || q) && <Link className="px-2 py-2 text-sm text-amber-800 underline" href="/purchases">Clear</Link>}
        </form>
      </Card>
      {!rows.length ? <EmptyState title={q || from || to ? 'No matching expenses' : 'No expenses recorded'} description={q || from || to ? 'Try changing your search or date range.' : 'Record an inventory expense to begin tracking acquisition costs and supplier balances.'} action={!q && !from && !to ? <Link className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white" href="/purchases/new">Record your first expense</Link> : undefined} /> : <Card className="overflow-x-auto">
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
