'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export const links = [
  ['Dashboard', '/'], ['Sales', '/sales'], ['Purchases', '/purchases'],
  ['Products', '/products'], ['Inventory items', '/inventory'],
  ['Customers', '/customers'], ['Suppliers', '/suppliers'], ['Reports', '/reports'],
] as const;

export function Navigation() {
  const pathname = usePathname();
  return <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto md:grid md:overflow-visible">
    {links.map(([name, href]) => {
      const active = href === '/' ? pathname === href : pathname.startsWith(href);
      return <Link key={href} href={href} className={cn('shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-stone-800 hover:text-white', active ? 'bg-amber-400 text-stone-950' : 'text-stone-300')}>{name}</Link>;
    })}
  </nav>;
}
