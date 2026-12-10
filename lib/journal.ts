import { prisma } from '@/lib/prisma';
import { paymentReceiptSchema, purchaseSchema, saleSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';
export async function createSale(input: unknown) {
  const v = saleSchema.parse(input);
  if (v.type === 'WHOLESALE' && !v.customerId) {
    throw new Error('A store/customer is required for a wholesale sale');
  }
  const sub = v.items.reduce(
    (n, x) => n + x.quantity * x.unitPrice - (x.discount || 0),
    0,
  );
  const total = Math.max(0, sub - v.discount);
  const paid = v.payments.reduce((n, x) => n + x.amount, 0);
  if (paid > total) throw new Error('Payments cannot exceed total');
  return prisma.$transaction(async (tx) => {
    if (v.customerId) {
      const customer = await tx.customer.findUnique({
        where: { id: v.customerId },
        select: { active: true, customerType: true },
      });
      const expectedType = v.type === 'WHOLESALE' ? 'WHOLESALE_STORE' : 'RETAIL_CUSTOMER';
      if (!customer || !customer.active || customer.customerType !== expectedType) {
        throw new Error(`Select an active ${v.type === 'WHOLESALE' ? 'wholesale store' : 'retail customer'}`);
      }
    }
    const last = await tx.sale.aggregate({ _max: { number: true } });
    const sale = await tx.sale.create({
      data: {
        number: (last._max.number || 0) + 1,
        type: v.type,
        customerId: v.customerId || null,
        date: v.date,
        subtotal: sub,
        discount: v.discount,
        total,
        notes: v.notes,
        items: {
          create: v.items.map((x) => ({
            productId: x.id,
            description: x.description,
            quantity: x.quantity,
            unitPrice: x.unitPrice,
            discount: x.discount || 0,
            lineTotal: x.quantity * x.unitPrice - (x.discount || 0),
          })),
        },
        payments: { create: v.payments },
      },
    });
    await tx.auditLog.create({
      data: {
        entityType: 'SALE',
        entityId: sale.id,
        action: 'CREATED',
        saleId: sale.id,
        details: { total, paid },
      },
    });
    return sale;
  });
}
export async function createPurchase(input: unknown) {
  const v = purchaseSchema.parse(input);
  const total = v.items.reduce((n, x) => n + x.quantity * x.unitPrice, 0);
  const paid = v.payments.reduce((n, x) => n + x.amount, 0);
  if (paid > total) throw new Error('Payments cannot exceed total');
  return prisma.$transaction(async (tx) => {
    const last = await tx.purchase.aggregate({ _max: { number: true } });
    const p = await tx.purchase.create({
      data: {
        number: (last._max.number || 0) + 1,
        supplierId: v.supplierId,
        date: v.date,
        total,
        notes: v.notes,
        items: {
          create: v.items.map((x) => ({
            inventoryItemId: x.id,
            description: x.description,
            quantity: x.quantity,
            unitPrice: x.unitPrice,
            lineTotal: x.quantity * x.unitPrice,
          })),
        },
        payments: { create: v.payments },
      },
    });
    await tx.auditLog.create({
      data: {
        entityType: 'PURCHASE',
        entityId: p.id,
        action: 'CREATED',
        purchaseId: p.id,
        details: { total, paid },
      },
    });
    return p;
  });
}
export async function cancelJournal(
  kind: 'sale' | 'purchase',
  id: string,
  reason: string,
) {
  if (!reason.trim()) throw new Error('Cancellation reason is required');
  return prisma.$transaction(async (tx) => {
    if (kind === 'sale') {
      const row = await tx.sale.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancellationReason: reason,
        },
      });
      await tx.auditLog.create({
        data: {
          entityType: 'SALE',
          entityId: id,
          action: 'CANCELLED',
          details: { reason },
          saleId: id,
        },
      });
      return row;
    }
    const row = await tx.purchase.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: reason,
      },
    });
    await tx.auditLog.create({
      data: {
        entityType: 'PURCHASE',
        entityId: id,
        action: 'CANCELLED',
        details: { reason },
        purchaseId: id,
      },
    });
    return row;
  });
}

export async function updateJournalDetails(
  kind: 'sale' | 'purchase',
  id: string,
  input: { date: Date; notes?: string; customerId?: string; supplierId?: string },
) {
  const data = { date: input.date, notes: input.notes || null };
  if (kind === 'sale') {
    await prisma.sale.update({ where: { id }, data: { ...data, customerId: input.customerId || null } });
    await prisma.auditLog.create({ data: { entityType: 'SALE', entityId: id, action: 'DETAILS_UPDATED', saleId: id } });
  } else {
    await prisma.purchase.update({ where: { id }, data: { ...data, supplierId: input.supplierId! } });
    await prisma.auditLog.create({ data: { entityType: 'PURCHASE', entityId: id, action: 'DETAILS_UPDATED', purchaseId: id } });
  }
  revalidatePath(kind === 'sale' ? '/sales' : '/purchases');
  revalidatePath(`${kind === 'sale' ? '/sales' : '/purchases'}/${id}`);
}

export async function recordSalePayment(id: string, input: unknown) {
  const payment = paymentReceiptSchema.parse(input);
  await prisma.$transaction(async (tx) => {
    const sale = await tx.sale.findUnique({
      where: { id },
      select: { total: true, status: true, payments: { select: { amount: true } } },
    });
    if (!sale) throw new Error('Sale not found');
    if (sale.status !== 'ACTIVE') throw new Error('Payments cannot be added to a cancelled sale');

    const paid = sale.payments.reduce((sum, item) => sum + Number(item.amount), 0);
    const remaining = Number(sale.total) - paid;
    if (payment.amount > remaining) {
      throw new Error('Payment cannot exceed the outstanding balance');
    }

    const recorded = await tx.salePayment.create({
      data: { saleId: id, ...payment, reference: payment.reference || null },
    });
    await tx.auditLog.create({
      data: {
        entityType: 'SALE',
        entityId: id,
        action: 'PAYMENT_RECORDED',
        saleId: id,
        details: { amount: payment.amount, method: payment.method },
      },
    });
    return recorded;
  });
  revalidatePath('/');
  revalidatePath('/sales');
  revalidatePath(`/sales/${id}`);
}

export async function resetAllRecords() {
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.salePayment.deleteMany(),
    prisma.purchasePayment.deleteMany(),
    prisma.saleItem.deleteMany(),
    prisma.purchaseItem.deleteMany(),
    prisma.sale.deleteMany(),
    prisma.purchase.deleteMany(),
    prisma.product.deleteMany(),
    prisma.inventoryItem.deleteMany(),
    prisma.customer.deleteMany(),
    prisma.supplier.deleteMany(),
  ]);
}
