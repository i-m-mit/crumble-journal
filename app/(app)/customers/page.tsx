import { prisma } from '@/lib/prisma';
import { customerSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import { Button, Card, FormField, FormHeading, PageHeader } from '@/components/ui';
export default async function Customers() {
  const rows = await prisma.customer.findMany({ orderBy: { name: 'asc' } });
  async function add(f: FormData) {
    'use server';
    await prisma.customer.create({
      data: customerSchema.parse({
        name: f.get('name'),
        phone: f.get('phone') || undefined,
        email: f.get('email') || undefined,
      }),
    });
    revalidatePath('/customers');
  }
  return (
    <>
      <PageHeader
        eyebrow="Customer directory"
        title="Customers"
        description="Keep contact details close at hand when recording a sale."
      />
      <Card className="max-w-4xl">
        <FormHeading
          title="Add a customer"
          description="Only a name is required; add a phone number or email for follow-up."
        />
        <form action={add} className="grid gap-5 md:grid-cols-2">
          <FormField label="Customer name">
            <input name="name" required placeholder="e.g. Priya Shah" />
          </FormField>
          <FormField label="Phone number" hint="Optional">
            <input name="phone" type="tel" placeholder="e.g. +91 98765 43210" />
          </FormField>
          <FormField label="Email address" hint="Optional">
            <input name="email" type="email" placeholder="e.g. priya@example.com" />
          </FormField>
          <div className="flex items-end">
            <Button className="w-full md:w-auto">Save customer</Button>
          </div>
        </form>
      </Card>
      <Card className="mt-6">
        <h2 className="mb-3 font-semibold">Saved customers</h2>
        {rows.map((x) => (
          <p className="border-t border-stone-100 py-3" key={x.id}>
            {x.name}{' '}
            <span className="text-stone-500">{x.phone || x.email || ''}</span>
          </p>
        ))}
        {!rows.length && <p className="py-3 text-sm text-stone-500">No customers saved yet.</p>}
      </Card>
    </>
  );
}
