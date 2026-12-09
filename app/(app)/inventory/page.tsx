import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { Button, Card, FormField, FormHeading, PageHeader } from '@/components/ui';
import { money } from '@/lib/utils';
export default async function Inventory({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim() || '';
  const rows = await prisma.inventoryItem.findMany({
    orderBy: { name: 'asc' },
    where: q ? { OR: [{ name: { contains: q } }, { unit: { contains: q } }] } : undefined,
    include: {
      purchaseItems: {
        include: {
          purchase: { select: { date: true, status: true } },
        },
      },
    },
  });
  async function add(f: FormData) {
    'use server';
    await prisma.inventoryItem.create({
      data: {
        name: String(f.get('name')),
        unit: String(f.get('unit') || 'unit'),
      },
    });
    revalidatePath('/inventory');
  }
  return (
    <>
      <PageHeader
        eyebrow="Inventory catalogue"
        title="Inventory items"
        description="Create the ingredients and supplies you purchase, then track their acquisition history as expenses."
      />
      <Card className="max-w-3xl">
        <FormHeading
          title="Add an inventory item"
          description="Use the unit you normally buy and record it in, such as kg, litre, pack, or piece."
        />
        <form action={add} className="grid gap-5 md:grid-cols-[1fr_180px_auto]">
          <FormField label="Item name">
            <input name="name" required placeholder="e.g. All-purpose flour" />
          </FormField>
          <FormField label="Unit">
            <input name="unit" placeholder="e.g. kg" />
          </FormField>
          <div className="flex items-end">
            <Button className="w-full">Save item</Button>
          </div>
        </form>
      </Card>
      <Card className="mt-6 overflow-x-auto">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold">Acquisition summary</h2>
            <p className="mt-1 text-sm text-stone-500">
              Based on active inventory expense entries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3"><form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Search inventory" aria-label="Search inventory" className="mt-0 w-48" /><button className="border border-stone-300 text-stone-700">Search</button></form>{q && <a className="text-sm text-amber-800 underline" href="/inventory">Clear</a>}<span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">{rows.length} items</span></div>
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="p-2">Item</th>
              <th className="p-2">Quantity acquired</th>
              <th className="p-2">Last acquisition rate</th>
              <th className="p-2">Average acquisition rate</th>
              <th className="p-2">Acquisition cost</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => {
              const acquisitions = x.purchaseItems.filter(
                (item) => item.purchase.status === 'ACTIVE',
              );
              const quantity = acquisitions.reduce(
                (total, item) => total + Number(item.quantity),
                0,
              );
              const cost = acquisitions.reduce(
                (total, item) => total + Number(item.lineTotal),
                0,
              );
              const latest = acquisitions.sort(
                (a, b) => b.purchase.date.getTime() - a.purchase.date.getTime(),
              )[0];
              return (
                <tr className="border-t" key={x.id}>
                  <td className="p-2">
                    {x.name}{' '}
                    <span className="text-stone-500">({x.unit})</span>
                  </td>
                  <td className="p-2">
                    {quantity || '—'} {quantity ? x.unit : ''}
                  </td>
                  <td className="p-2">
                    {latest ? money(latest.unitPrice) : '—'}
                  </td>
                  <td className="p-2">
                    {quantity ? money(cost / quantity) : '—'}
                  </td>
                  <td className="p-2">{cost ? money(cost) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-2 text-sm text-stone-500">{q ? 'No matching inventory items.' : 'No inventory items yet.'}</p>
        )}
        <p className="mt-3 text-xs text-stone-500">
          Quantity and acquisition rates come from active purchase expense
          entries. This does not calculate stock on hand or consumption.
        </p>
      </Card>
    </>
  );
}
