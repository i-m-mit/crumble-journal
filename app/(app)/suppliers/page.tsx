import { prisma } from '@/lib/prisma';
import { supplierSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import { Button, Card, FormField, FormHeading, PageHeader } from '@/components/ui';
export default async function Suppliers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim() || '';
  const rows = await prisma.supplier.findMany({ where: q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { contactName: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }, { email: { contains: q, mode: 'insensitive' } }] } : undefined, orderBy: { name: 'asc' } });
  async function add(f: FormData) {
    'use server';
    await prisma.supplier.create({
      data: supplierSchema.parse({
        name: f.get('name'),
        contactName: f.get('contactName') || undefined,
        phone: f.get('phone') || undefined,
        email: f.get('email') || undefined,
        address: f.get('address') || undefined,
      }),
    });
    revalidatePath('/suppliers');
  }
  async function update(f: FormData) {
    'use server';
    await prisma.supplier.update({ where: { id: String(f.get('id')) }, data: supplierSchema.parse({ name: f.get('name'), contactName: f.get('contactName') || undefined, phone: f.get('phone') || undefined, email: f.get('email') || undefined, address: f.get('address') || undefined }) });
    revalidatePath('/suppliers'); revalidatePath('/purchases/new');
  }
  async function archive(f: FormData) {
    'use server';
    await prisma.supplier.update({ where: { id: String(f.get('id')) }, data: { active: false } });
    revalidatePath('/suppliers'); revalidatePath('/purchases/new');
  }
  return (
    <>
      <PageHeader
        eyebrow="Purchasing directory"
        title="Suppliers"
        description="Set up suppliers once, then select them while recording an inventory expense."
      />
      <Card className="max-w-4xl">
        <FormHeading
          title="Add a supplier"
          description="The supplier name is required; the remaining details are optional."
        />
        <form action={add} className="grid gap-5 md:grid-cols-2">
          <FormField label="Business name">
            <input name="name" required placeholder="e.g. Sunrise Mills" />
          </FormField>
          <FormField label="Contact person" hint="Optional">
            <input name="contactName" placeholder="e.g. Anil Kumar" />
          </FormField>
          <FormField label="Phone number" hint="Optional">
            <input name="phone" type="tel" placeholder="e.g. +91 98765 43210" />
          </FormField>
          <FormField label="Email address" hint="Optional">
            <input name="email" type="email" placeholder="e.g. orders@example.com" />
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Address" hint="Optional">
              <input name="address" placeholder="Street, city, postal code" />
            </FormField>
          </div>
          <div className="md:col-span-2">
            <Button>Save supplier</Button>
          </div>
        </form>
      </Card>
      <Card className="mt-6"><div className="mb-4 flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-semibold">Saved suppliers</h2><p className="mt-1 text-sm text-stone-500">Edit details here, or archive a supplier to hide them from new expenses.</p></div><div className="flex items-center gap-3"><form className="flex gap-2"><input aria-label="Search suppliers" name="q" defaultValue={q} placeholder="Search suppliers" className="mt-0 w-48" /><button className="border border-stone-300 text-stone-700">Search</button></form><span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">{rows.filter(x => x.active).length} active</span></div></div><div className="grid gap-4 lg:grid-cols-2">{rows.map((x) => <form action={update} className="rounded-xl border border-stone-200 p-4" key={x.id}><input type="hidden" name="id" value={x.id} /><div className="mb-3 flex items-center justify-between"><span className="text-sm font-semibold">{x.active ? 'Active supplier' : 'Archived supplier'}</span>{!x.active && <span className="rounded-full bg-stone-100 px-2 py-1 text-xs text-stone-600">Archived</span>}</div><div className="grid gap-3 sm:grid-cols-2"><FormField label="Business name"><input name="name" required defaultValue={x.name} /></FormField><FormField label="Contact person"><input name="contactName" defaultValue={x.contactName || ''} /></FormField><FormField label="Phone"><input name="phone" defaultValue={x.phone || ''} /></FormField><FormField label="Email"><input name="email" type="email" defaultValue={x.email || ''} /></FormField><div className="sm:col-span-2"><FormField label="Address"><input name="address" defaultValue={x.address || ''} /></FormField></div></div><div className="mt-4 flex flex-wrap gap-2"><button className="bg-stone-900 text-white">Save changes</button>{x.phone && <a className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700" href={`tel:${x.phone}`}>Call</a>}{x.email && <a className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700" href={`mailto:${x.email}`}>Email</a>}{x.active && <button formAction={archive} className="border border-stone-300 text-stone-700">Archive</button>}</div></form>)}</div>{!rows.length && <p className="py-3 text-sm text-stone-500">No suppliers saved yet.</p>}</Card>
    </>
  );
}
