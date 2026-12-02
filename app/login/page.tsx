import { signIn } from '@/lib/auth';
import { redirect } from 'next/navigation';
export default function Login() {
  async function login(f: FormData) {
    'use server';
    const ok = await signIn(String(f.get('email')), String(f.get('password')));
    if (ok) redirect('/');
    redirect('/login?error=1');
  }
  return (
    <main className="grid min-h-screen place-items-center p-5">
      <form
        action={login}
        className="w-full max-w-sm space-y-4 rounded-xl bg-white p-7 shadow"
      >
        <h1 className="text-2xl font-bold">Crumb Journal</h1>
        <p className="text-sm text-stone-500">Owner sign in</p>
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
        <button className="w-full bg-amber-700 text-white">Sign in</button>
      </form>
    </main>
  );
}
