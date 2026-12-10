import { prisma } from '@/lib/prisma';
import { customerSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import { Button, Card, FormField, FormHeading, PageHeader } from '@/components/ui';
import Link from 'next/link';
export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const params = await searchParams;
  const q = params.q?.trim() || '';
  const type = params.type === 'RETAIL_CUSTOMER' || params.type === 'WHOLESALE_STORE' ? params.type : undefined;
  const rows = await prisma.customer.findMany({ where: q || type ? { ...(type ? { customerType: type } : {}), ...(q ? { OR: [{ name: { contains: q } }, { phone: { contains: q } }, { email: { contains: q } }] } : {}) } : undefined, orderBy: { name: 'asc' } });
  async function add(f: FormData) {
    'use server';
    await prisma.customer.create({
      data: customerSchema.parse({
        name: f.get('name'),
        phone: f.get('phone') || undefined,
        email: f.get('email') || undefined,
        customerType: f.get('customerType'),
      }),
    });
    revalidatePath('/customers');
  }
  async function update(f: FormData) {
    'use server';
    await prisma.customer.update({ where: { id: String(f.get('id')) }, data: customerSchema.parse({ name: f.get('name'), phone: f.get('phone') || undefined, email: f.get('email') || undefined, customerType: f.get('customerType') }) });
    revalidatePath('/customers'); revalidatePath('/sales/new');
  }
  async function archive(f: FormData) {
    'use server';
    await prisma.customer.update({ where: { id: String(f.get('id')) }, data: { active: false } });
    revalidatePath('/customers'); revalidatePath('/sales/new');
  }
  return (
    <>
      <PageHeader
        eyebrow="Customer directory"
        title="Retail customers & wholesale stores"
        description="Keep retail customers and wholesale store accounts separate."
      />
      <Card className="max-w-4xl">
        <FormHeading
          title="Add a customer or store"
          description="Choose the account type so it appears only in the correct sale workflow."
        />
        <form action={add} className="grid gap-5 md:grid-cols-2">
          <FormField label="Customer name">
            <input name="name" required placeholder="e.g. Priya Shah" />
          </FormField>
          <FormField label="Phone number" hint="Optional">
            <input name="phone" type="tel" placeholder="e.g. +91 98765 43210" />
          </FormField>
          <FormField label="Account type">
            <select name="customerType" defaultValue="RETAIL_CUSTOMER"><option value="RETAIL_CUSTOMER">Retail customer</option><option value="WHOLESALE_STORE">Wholesale store</option></select>
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Email address" hint="Optional">
              <input name="email" type="email" placeholder="e.g. priya@example.com" />
            </FormField>
          </div>
          <div className="flex items-end md:col-span-2">
            <Button className="w-full md:w-auto">Save customer</Button>
          </div>
        </form>
      </Card>
      <Card className="mt-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-semibold">Saved accounts</h2><p className="mt-1 text-sm text-stone-500">Retail customers and wholesale stores are kept in separate sale lists.</p></div><div className="flex items-center gap-3"><form className="flex flex-wrap gap-2"><input aria-label="Search customers" name="q" defaultValue={q} placeholder="Search accounts" className="mt-0 w-48" /><select name="type" defaultValue={type || ''}><option value="">All account types</option><option value="RETAIL_CUSTOMER">Retail customers</option><option value="WHOLESALE_STORE">Wholesale stores</option></select><button className="border border-stone-300 text-stone-700">Search</button></form><span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">{rows.filter(x => x.active).length} active</span></div></div>
        <div className="grid gap-4 lg:grid-cols-2">{rows.map((x) => <form action={update} className="rounded-xl border border-stone-200 p-4" key={x.id}><input type="hidden" name="id" value={x.id} /><div className="mb-3 flex items-center justify-between"><span className="text-sm font-semibold">{x.customerType === 'WHOLESALE_STORE' ? 'Wholesale store' : 'Retail customer'}</span>{!x.active && <span className="rounded-full bg-stone-100 px-2 py-1 text-xs text-stone-600">Archived</span>}</div><div className="grid gap-3 sm:grid-cols-2"><FormField label="Name"><input name="name" required defaultValue={x.name} /></FormField><FormField label="Phone"><input name="phone" defaultValue={x.phone || ''} /></FormField><FormField label="Account type"><select name="customerType" defaultValue={x.customerType}><option value="RETAIL_CUSTOMER">Retail customer</option><option value="WHOLESALE_STORE">Wholesale store</option></select></FormField><div className="sm:col-span-2"><FormField label="Email"><input name="email" type="email" defaultValue={x.email || ''} /></FormField></div></div><div className="mt-4 flex flex-wrap gap-2"><button className="bg-stone-900 text-white">Save changes</button>{x.customerType === 'WHOLESALE_STORE' && <Link className="rounded-lg border border-amber-700 px-3 py-2 text-sm font-semibold text-amber-800" href={`/customers/${x.id}`}>View store account</Link>}{x.phone && <a className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700" href={`tel:${x.phone}`}>Call</a>}{x.email && <a className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700" href={`mailto:${x.email}`}>Email</a>}{x.active && <button formAction={archive} className="border border-stone-300 text-stone-700">Archive</button>}</div></form>)}</div>
        {!rows.length && <p className="py-3 text-sm text-stone-500">No customers saved yet.</p>}
      </Card>
    </>
  );
}
