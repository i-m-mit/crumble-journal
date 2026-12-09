import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { productSchema } from '@/lib/validations';
import {
  Button,
  Card,
  EmptyState,
  FormHeading,
  PageHeader,
} from '@/components/ui';
import { DeleteProduct } from '@/components/delete-product';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
async function savePhoto(file: File) {
  if (!file.size) return undefined;
  if (!file.type.startsWith('image/'))
    throw new Error('Please upload an image file');
  const name = `${crypto.randomUUID()}.${file.name.split('.').pop() || 'jpg'}`;
  const dir = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim() || '';
  const [rows, productTypes] = await Promise.all([
    prisma.product.findMany({
      orderBy: { name: 'asc' },
      include: { productType: true },
      where: q ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }, { productType: { name: { contains: q } } }] } : undefined,
    }),
    prisma.productType.findMany({ orderBy: { name: 'asc' } }),
  ]);
  async function add(f: FormData) {
    'use server';
    const v = productSchema.parse({
      name: f.get('name'),
      sku: f.get('sku') || undefined,
      retailPrice: f.get('retailPrice'),
      wholesalePrice: f.get('wholesalePrice') || undefined,
      productTypeId: f.get('productTypeId') || undefined,
      active: true,
    });
    await prisma.product.create({
      data: { ...v, imageUrl: await savePhoto(f.get('photo') as File) },
    });
    revalidatePath('/products');
    revalidatePath('/sales/new');
  }
  async function addProductType(f: FormData) {
    'use server';
    const name = String(f.get('name') || '').trim();
    if (name.length < 2) throw new Error('Product type must be at least 2 characters');
    await prisma.productType.create({ data: { name } });
    revalidatePath('/products');
  }
  async function update(f: FormData) {
    'use server';
    const photo = await savePhoto(f.get('photo') as File);
    await prisma.product.update({
      where: { id: String(f.get('id')) },
      data: {
        name: String(f.get('name')),
        sku: String(f.get('sku')) || null,
        retailPrice: Number(f.get('retailPrice')),
        wholesalePrice: f.get('wholesalePrice')
          ? Number(f.get('wholesalePrice'))
          : null,
        productTypeId: String(f.get('productTypeId')) || null,
        ...(photo ? { imageUrl: photo } : {}),
      },
    });
    revalidatePath('/products');
    revalidatePath('/sales/new');
  }
  async function remove(f: FormData) {
    'use server';
    await prisma.product.delete({ where: { id: String(f.get('id')) } });
    revalidatePath('/products');
    revalidatePath('/sales/new');
  }
  return (
    <>
      <PageHeader
        eyebrow="Sales catalogue"
        title="Products"
        description="Create polished product cards for faster, more accurate sale entry."
      />
      <Card>
        <FormHeading
          title="Add a product"
          description="Set the selling prices and optionally add a photo for quick recognition at checkout."
        />
        <form action={add} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Label text="Product name">
            <input name="name" required />
          </Label>
          <Label text="SKU">
            <input name="sku" />
          </Label>
          <Label text="Product type">
            <select name="productTypeId" required defaultValue="product-type-baked-goods">
              {productTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
            </select>
          </Label>
          <Label text="Product photo">
            <input name="photo" type="file" accept="image/*" />
          </Label>
          <Label text="Retail price">
            <input name="retailPrice" required type="number" min="0" step="0.01" inputMode="decimal" />
          </Label>
          <Label text="Wholesale price">
            <input name="wholesalePrice" type="number" min="0" step="0.01" inputMode="decimal" />
          </Label>
          <div className="flex items-end">
            <Button className="w-full">Save product</Button>
          </div>
        </form>
      </Card>
      <form className="mt-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search products, SKU, or category" aria-label="Search products" className="w-full sm:w-80" />
        <button className="bg-stone-800 text-white">Search</button>
        {q && <a className="px-3 py-2 text-sm text-amber-800 underline" href="/products">Clear</a>}
      </form>
      <Card className="mt-5">
        <FormHeading title="Product types" description="Use the built-in categories or add a custom type for your catalogue." />
        <div className="mb-4 flex flex-wrap gap-2">
          {productTypes.map((type) => (
            <span key={type.id} className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-900">{type.name}</span>
          ))}
        </div>
        <form action={addProductType} className="flex flex-wrap items-end gap-3">
          <Label text="Custom product type">
            <input name="name" required minLength={2} placeholder="e.g. Seasonal specials" />
          </Label>
          <Button>Add type</Button>
        </form>
      </Card>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((x) => (
          <Card key={x.id} className="overflow-hidden p-0">
            {x.imageUrl ? (
              <img
                src={x.imageUrl}
                alt=""
                className="h-36 w-full object-cover"
              />
            ) : (
              <div className="grid h-36 place-items-center bg-amber-50 text-4xl">
                🥖
              </div>
            )}
            <form action={update} className="grid gap-2 p-4">
              <input type="hidden" name="id" value={x.id} />
              <Label text="Product name">
                <input name="name" defaultValue={x.name} />
              </Label>
              <Label text="SKU">
                <input name="sku" defaultValue={x.sku || ''} />
              </Label>
              <Label text="Product type">
                <select name="productTypeId" required defaultValue={x.productTypeId || 'product-type-baked-goods'}>
                  {productTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
                </select>
              </Label>
              <div className="grid grid-cols-2 gap-2">
                <Label text="Retail price">
                  <input
                    name="retailPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    defaultValue={String(x.retailPrice)}
                  />
                </Label>
                <Label text="Wholesale price">
                  <input
                    name="wholesalePrice"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    defaultValue={
                      x.wholesalePrice ? String(x.wholesalePrice) : ''
                    }
                  />
                </Label>
              </div>
              <Label text="Replace photo">
                <input name="photo" type="file" accept="image/*" />
              </Label>
              <div className="flex flex-wrap gap-2">
                <button className="bg-stone-800 text-white">
                  Save changes
                </button>
              </div>
            </form>
            <div className="flex gap-2 px-4 pb-4">
              <DeleteProduct id={x.id} action={remove} />
            </div>
          </Card>
        ))}
      </div>
      {!rows.length && (
        <div className="mt-5">
          <EmptyState
            title={q ? 'No matching products' : 'No products yet'}
            description={q ? 'Try a different product name, SKU, or category.' : 'Add your first product above to begin building a fast checkout catalogue.'}
          />
        </div>
      )}
    </>
  );
}
function Label({
  text,
  children,
}: {
  text: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1 text-sm font-medium text-stone-700">
      <span>{text}</span>
      {children}
    </label>
  );
}
