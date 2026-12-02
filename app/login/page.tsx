import { signIn } from '@/lib/auth';
import { redirect } from 'next/navigation';
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  async function login(f: FormData) {
    'use server';
    const ok = await signIn(String(f.get('email')), String(f.get('password')));
    if (ok) redirect('/');
    redirect('/login?error=1');
  }
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top_left,_#fef3c7,_transparent_35%),radial-gradient(circle_at_bottom_right,_#ffedd5,_transparent_30%)] p-5">
      <form
        action={login}
        className="w-full max-w-sm space-y-5 rounded-2xl border border-stone-200 bg-white p-7 shadow-xl shadow-stone-200/60"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-amber-700">Bakery operations</p>
          <h1 className="mt-2 text-2xl font-bold">Crumb Journal</h1>
          <p className="mt-1 text-sm text-stone-500">Sign in to manage today’s journal.</p>
        </div>
        {(await searchParams).error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">That email or password wasn’t recognised.</p>}
        <input
          name="email"
          placeholder="Email"
          type="email"
          required
          className="w-full"
        />
        <input
          name="password"
          placeholder="Password"
          type="password"
          required
          className="w-full"
        />
        <button className="w-full bg-amber-700 text-white hover:bg-amber-800">Sign in</button>
      </form>
    </main>
  );
}
