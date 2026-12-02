import { cn } from '@/lib/utils';
import { ReactNode } from 'react';
export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-xl border border-stone-200 bg-white p-5 shadow-sm',
        className,
      )}
    >
      {children}
    </section>
  );
}
export function Button({
  children,
  className,
  ...p
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50',
        className,
      )}
      {...p}
    >
      {children}
    </button>
  );
}

export function StatusBadge({ status }: { status: 'ACTIVE' | 'CANCELLED' | 'PAID' | 'DUE' }) {
  const styles = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    CANCELLED: 'bg-stone-100 text-stone-600 ring-stone-500/20',
    PAID: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    DUE: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  };
  const labels = { ACTIVE: 'Active', CANCELLED: 'Cancelled', PAID: 'Paid', DUE: 'Payment due' };
  return <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', styles[status])}>{labels[status]}</span>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="grid min-h-48 place-items-center rounded-xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center">
      <div className="max-w-sm">
        <div className="mx-auto mb-3 grid size-10 place-items-center rounded-full bg-amber-100 text-lg">✦</div>
        <h2 className="font-semibold text-stone-900">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-stone-500">{description}</p>
        {action && <div className="mt-4">{action}</div>}
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="mb-7 max-w-2xl">
      {eyebrow && (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
          {eyebrow}
        </p>
      )}
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">{title}</h1>
      {description && <p className="mt-2 text-stone-600">{description}</p>}
    </header>
  );
}

export function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid grid-rows-[1.25rem_auto_1rem] items-start gap-1 text-sm font-semibold leading-5 text-stone-700">
      <span>{label}</span>
      {children}
      <span className="min-h-4 text-xs font-normal text-stone-500">{hint || '\u00a0'}</span>
    </label>
  );
}

export function FormHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5 border-b border-stone-100 pb-4">
      <h2 className="font-semibold text-stone-900">{title}</h2>
      <p className="mt-1 text-sm text-stone-500">{description}</p>
    </div>
  );
}
