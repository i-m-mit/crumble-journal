import { signedIn } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Shell } from '@/components/shell';
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await signedIn())) redirect('/login');
  return <Shell>{children}</Shell>;
}
