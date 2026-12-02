import type { Sale } from '@/types/pos';

/** Legacy and locally queued sales have no status and remain completed. */
export function completedSales(sales: Sale[]): Sale[] {
  return sales.filter(sale => sale.status !== 'cancelled');
}