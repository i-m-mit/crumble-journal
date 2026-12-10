import { prisma } from '@/lib/prisma';
import { createSale } from '@/lib/journal';
import { redirect } from 'next/navigation';
import { SaleCart } from '@/components/sale-cart';
import { customerSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
export default async function NewSale() {
  const [products, customers, productTypes] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      include: { productType: true },
    }),
    prisma.customer.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
    prisma.productType.findMany({ orderBy: { name: 'asc' } }),
  ]);
  async function save(f: FormData) {
    'use server';
    await createSale({
      type: f.get('type'),
      customerId: f.get('customerId') || undefined,
      date: new Date(String(f.get('date'))),
      discount: Number(f.get('discount') || 0),
      notes: f.get('notes') || undefined,
      items: JSON.parse(String(f.get('items'))),
      payments: JSON.parse(String(f.get('payments'))).filter(
        (x: { amount: number }) => Number(x.amount) > 0,
      ),
    });
    redirect('/sales');
  }
  async function addCustomer(f: FormData) {
    'use server';
    const customer = await prisma.customer.create({
      data: customerSchema.parse({
        name: f.get('name'),
        customerType: f.get('customerType'),
      }),
    });
    revalidatePath('/customers');
    revalidatePath('/sales/new');
    return { id: customer.id, name: customer.name, customerType: customer.customerType };
  }
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">New sale</h1>
        <p className="mt-1 text-stone-600">
          Select products, review the cart, then record the sale.
        </p>
      </div>
      <SaleCart
        products={products.map((x) => ({
          ...x,
          retailPrice: String(x.retailPrice),
          wholesalePrice: x.wholesalePrice ? String(x.wholesalePrice) : null,
          productTypeId: x.productTypeId,
          productTypeName: x.productType?.name || null,
        }))}
        productTypes={productTypes}
        customers={customers}
        addCustomer={addCustomer}
        submit={save}
      />
    </>
  );
}
