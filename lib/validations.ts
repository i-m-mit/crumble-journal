import { z } from 'zod';
const money = z.coerce.number().nonnegative();
export const paymentReceiptSchema = z.object({
  method: z.enum(['CASH', 'CARD', 'UPI', 'BANK_TRANSFER', 'OTHER']),
  amount: z.coerce.number().positive(),
  reference: z.string().trim().optional(),
});
export const productSchema = z.object({
  name: z.string().min(2),
  sku: z.string().optional(),
  retailPrice: money,
  wholesalePrice: money.optional(),
  productTypeId: z.string().min(1).optional(),
  active: z.boolean().default(true),
});
export const supplierSchema = z.object({
  name: z.string().min(2),
  contactName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().or(z.literal('')).optional(),
  address: z.string().optional(),
});
export const customerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  email: z.string().email().or(z.literal('')).optional(),
  customerType: z.enum(['RETAIL_CUSTOMER', 'WHOLESALE_STORE']).default('RETAIL_CUSTOMER'),
});
export const journalItem = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unitPrice: money,
  discount: money.optional(),
});
export const saleSchema = z.object({
  type: z.enum(['RETAIL', 'WHOLESALE']),
  customerId: z.string().optional(),
  date: z.coerce.date(),
  discount: money.default(0),
  notes: z.string().optional(),
  items: z.array(journalItem).min(1),
  payments: z
    .array(
      z.object({
        method: z.enum(['CASH', 'CARD', 'UPI', 'BANK_TRANSFER', 'OTHER']),
        amount: money,
        reference: z.string().optional(),
      }),
    )
    .default([]),
}).superRefine((sale, context) => {
  if (sale.type === 'WHOLESALE' && !sale.customerId) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['customerId'],
      message: 'A store/customer is required for a wholesale sale',
    });
  }
});
export const purchaseSchema = z.object({
  supplierId: z.string().min(1),
  date: z.coerce.date(),
  notes: z.string().optional(),
  items: z.array(journalItem).min(1),
  payments: z
    .array(
      z.object({
        method: z.enum(['CASH', 'CARD', 'UPI', 'BANK_TRANSFER', 'OTHER']),
        amount: money,
        reference: z.string().optional(),
      }),
    )
    .default([]),
});
