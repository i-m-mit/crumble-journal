import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Card, PageHeader } from '@/components/ui';
import { money } from '@/lib/utils';
import { ResetAllRecords } from '@/components/reset-all-records';
import { resetAllRecords } from '@/lib/journal';
import { signedIn } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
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
  async function reset(formData: FormData) {
    'use server';
    if (!(await signedIn())) throw new Error('You must be signed in to reset records.');
    if (formData.get('confirmation') !== 'RESET') {
      throw new Error('Type RESET to confirm.');
    }
    await resetAllRecords();
    revalidatePath('/', 'layout');
    redirect('/');
  }
  return (
    <>
      <PageHeader eyebrow="Business reporting" title="Reports" description="A concise summary of active sales and purchase expenses, ready to export." />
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
      <section className="mt-10 max-w-2xl rounded-xl border border-red-200 bg-red-50 p-5">
        <h2 className="font-semibold text-red-950">Danger zone</h2>
        <p className="mt-1 text-sm leading-6 text-red-800">
          Permanently delete every sale, purchase, payment, audit entry, product, inventory item, customer, and supplier. This cannot be undone.
        </p>
        <ResetAllRecords action={reset} />
      </section>
    </>
  );
}
