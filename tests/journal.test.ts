import { describe, it, expect } from 'vitest';
import { saleSchema, purchaseSchema } from '../lib/validations';
describe('journal validation', () => {
  it('requires a sale item', () =>
    expect(() =>
      saleSchema.parse({ type: 'RETAIL', date: new Date(), items: [] }),
    ).toThrow());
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
});
