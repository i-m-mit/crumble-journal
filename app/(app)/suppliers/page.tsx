import { prisma } from '@/lib/prisma';
import { supplierSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import { Button, Card, FormField, FormHeading, PageHeader } from '@/components/ui';
export default async function Suppliers() {
  const rows = await prisma.supplier.findMany({ orderBy: { name: 'asc' } });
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
      <Card className="mt-6">
        <h2 className="mb-3 font-semibold">Saved suppliers</h2>
        {rows.map((x) => (
          <p className="border-t border-stone-100 py-3" key={x.id}>
            {x.name}{' '}
            <span className="text-stone-500">
              {x.contactName || x.phone || ''}
            </span>
          </p>
        ))}
        {!rows.length && <p className="py-3 text-sm text-stone-500">No suppliers saved yet.</p>}
      </Card>
    </>
  );
}
