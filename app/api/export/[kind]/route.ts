import { prisma } from '@/lib/prisma';
import { signedIn } from '@/lib/auth';
export async function GET(
  _: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  if (!(await signedIn())) return new Response('Unauthorized', { status: 401 });
  const { kind } = await params;
  if (kind === 'sales') {
    const r = await prisma.sale.findMany({
      include: { customer: true, payments: true },
      orderBy: { date: 'desc' },
    });
    const csv = [
      'number,date,type,customer,total,paid,status',
      ...r.map((x) =>
        [
          x.number,
          x.date.toISOString().slice(0, 10),
          x.type,
          JSON.stringify(x.customer?.name || ''),
          x.total,
          x.payments.reduce((n, p) => n + Number(p.amount), 0),
          x.status,
        ].join(','),
      ),
    ].join('\n');
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename=sales.csv',
      },
    });
  }
  const r = await prisma.purchase.findMany({
    include: { supplier: true, payments: true },
    orderBy: { date: 'desc' },
  });
  const csv = [
    'number,date,supplier,total,paid,status',
    ...r.map((x) =>
      [
        x.number,
        x.date.toISOString().slice(0, 10),
        JSON.stringify(x.supplier.name),
        x.total,
        x.payments.reduce((n, p) => n + Number(p.amount), 0),
        x.status,
      ].join(','),
    ),
  ].join('\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename=purchases.csv',
    },
  });
}
