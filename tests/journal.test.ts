import { describe, it, expect } from 'vitest';
import { paymentReceiptSchema, saleSchema, purchaseSchema } from '../lib/validations';
import { saleTotal } from '../lib/utils';
describe('journal validation', () => {
  it('requires a sale item', () =>
    expect(() =>
      saleSchema.parse({ type: 'RETAIL', date: new Date(), items: [] }),
    ).toThrow());
  it('requires a store/customer for a wholesale sale', () =>
    expect(() =>
      saleSchema.parse({
        type: 'WHOLESALE',
        date: new Date(),
        items: [{ id: 'p1', description: 'Cake', quantity: 1, unitPrice: 100 }],
      }),
    ).toThrow('store/customer'));
  it('accepts partial purchase payment', () =>
    expect(
      purchaseSchema.parse({
        supplierId: 's1',
        date: new Date(),
        items: [{ id: 'i1', description: 'Flour', quantity: 1, unitPrice: 10 }],
        payments: [{ method: 'CASH', amount: 5 }],
      }).payments[0].amount,
    ).toBe(5));
  it('rejects negative line values', () =>
    expect(() =>
      saleSchema.parse({
        type: 'RETAIL',
        date: new Date(),
        items: [{ id: 'p', description: 'x', quantity: -1, unitPrice: 3 }],
      }),
    ).toThrow());
  it('requires a positive recorded payment', () =>
    expect(() =>
      paymentReceiptSchema.parse({ method: 'CASH', amount: 0 }),
    ).toThrow());
  it('calculates changed cart quantities correctly', () =>
    expect(saleTotal([{ quantity: 10, unitPrice: 90, discount: 0 }])).toBe(900));
});
