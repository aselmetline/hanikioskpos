import { describe, it, expect } from 'bun:test';
import type { Product, Sale } from '@/types/pos';
import { completedSales } from './saleStatus';
import { byProduct, byCategory, byInvoice, byCustomer } from './profitCalc';

const product: Product = { id: 'p1', name: 'Oil', nameAr: 'زيت', cost: 2, price: 4,
  stock: 10, category: 'oil', unit: 'لتر', lowStockAlert: 1 };
const sale: Sale = { id: 's1', items: [{ product, quantity: 1.5, discount: 0 }], subtotal: 6,
  total: 6, discount: 0, tax: 0, paymentMethod: 'cash', createdAt: new Date('2026-12-01T10:00:00Z') };
const cancelled: Sale = { ...sale, id: 's2', status: 'cancelled' };

describe('cancelled invoices do not contribute to sales or profits', () => {
  it('keeps legacy and pending sales but removes cancelled invoices from revenue', () => {
    expect(completedSales([sale, cancelled, { ...sale, id: 'offline', pendingSync: true }])
      .reduce((sum, row) => sum + row.total, 0)).toBe(12);
  });
  it('excludes cancelled quantity, revenue and cost from product margin', () => {
    const row = byProduct([sale, cancelled], [product], true)[0];
    expect([row.qty, row.revenue, row.cost, row.profit]).toEqual([1.5, 6, 3, 3]);
  });
  it('excludes cancelled invoices from category profits', () => {
    expect(byCategory([sale, cancelled], [product], id => id)[0].profit).toBe(3);
  });
  it('excludes cancelled invoices from invoice profits', () => {
    expect(byInvoice([sale, cancelled], [product]).map(row => row.key)).toEqual(['s1']);
  });
  it('excludes cancelled invoices from customer profits', () => {
    expect(byCustomer([sale, cancelled], [product], [], 'Walk-in')[0].revenue).toBe(6);
  });
});