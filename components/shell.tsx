import Link from 'next/link';
import { signOut } from '@/lib/auth';
const links = [
  ['Dashboard', '/'],
  ['Sales', '/sales'],
  ['Purchases', '/purchases'],
  ['Products', '/products'],
  ['Inventory items', '/inventory'],
  ['Customers', '/customers'],
  ['Suppliers', '/suppliers'],
  ['Reports', '/reports'],
];
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-stone-900 p-5 text-stone-100 md:w-60">
        <Link className="mb-8 block text-xl font-bold text-amber-300" href="/">
          Crumb Journal
        </Link>
        <nav className="grid gap-1">
          {links.map(([n, h]) => (
            <Link
              className="rounded px-3 py-2 hover:bg-stone-800"
              href={h}
              key={h}
            >
              {n}
            </Link>
          ))}
        </nav>
        <form
          action={async () => {
            'use server';
            await signOut();
          }}
        >
          <button className="mt-8 text-sm text-stone-400">Sign out</button>
        </form>
      </aside>
      <main className="mx-auto w-full max-w-7xl p-5 md:p-8">{children}</main>
    </div>
  );
}
