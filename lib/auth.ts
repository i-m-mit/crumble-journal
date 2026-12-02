import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const key = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'development-only-secret-change-me',
);
export async function signIn(email: string, password: string) {
  if (
    email !== process.env.OWNER_EMAIL ||
    password !== process.env.OWNER_PASSWORD
  )
    return false;
  const token = await new SignJWT({ role: 'owner' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(key);
  (await cookies()).set('bakery_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  return true;
}
export async function signedIn() {
  const token = (await cookies()).get('bakery_session')?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, key);
    return true;
  } catch {
    return false;
  }
}
export async function signOut() {
  (await cookies()).delete('bakery_session');
}
