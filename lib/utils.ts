import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...v: ClassValue[]) => twMerge(clsx(v));
export const money = (v: unknown) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(
    Number(v),
  );
export const outstanding = (total: unknown, paid: unknown) =>
  Math.max(0, Number(total) - Number(paid));

export const saleTotal = (
  items: Array<{ quantity?: number; unitPrice?: number; discount?: number }>,
  discount = 0,
) =>
  Math.max(
    0,
    items.reduce(
      (sum, item) =>
        sum +
        Number(item.quantity || 0) * Number(item.unitPrice || 0) -
        Number(item.discount || 0),
      0,
    ) - Number(discount || 0),
  );
