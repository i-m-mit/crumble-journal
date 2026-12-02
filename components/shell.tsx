import Link from 'next/link';
import { signOut } from '@/lib/auth';
import { Navigation } from '@/components/navigation';
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fcfbf8] md:flex">
      <aside className="border-b border-stone-800 bg-stone-900 p-4 text-stone-100 md:sticky md:top-0 md:flex md:h-screen md:w-64 md:flex-col md:border-b-0 md:p-5">
        <div className="mb-4 flex items-center justify-between md:mb-8">
          <Link className="text-xl font-bold text-amber-300" href="/">Crumb Journal</Link>
          <span className="rounded-full bg-stone-800 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 md:hidden">Owner</span>
        </div>
        <Navigation />
        <form
          action={async () => {
            'use server';
            await signOut();
          }}
        >
          <button className="mt-4 px-3 text-sm text-stone-400 hover:text-white md:mt-auto">Sign out</button>
        </form>
      </aside>
      <main className="mx-auto w-full max-w-7xl p-5 md:p-8">{children}</main>
    </div>
  );
}
