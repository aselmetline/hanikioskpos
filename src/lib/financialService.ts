import type { Product, CartItem } from '@/types/pos';
import { addQuantity, roundQuantity } from './quantity';

export const SERVICE_SEPARATOR = '::service:';
export const isFinancialService = (product: Product) => product.category === 'services' || product.isFinancialService === true;
export const serviceProductId = (id: string) => id.split(SERVICE_SEPARATOR)[0];
export const serviceAmounts = (item: CartItem) => ({
  serviceAmount: item.serviceAmount ?? item.product.serviceAmount,
  commissionAmount: item.commissionAmount ?? item.product.commissionAmount,
});
export function makeFinancialService(product: Product, principal: number, commission: number, lineId: string): Product {
  if (!Number.isFinite(principal) || principal <= 0 || !Number.isFinite(commission) || commission < 0 || principal > 9999999.999 || commission > 9999999.999) throw new Error('Invalid service amounts');
  return { ...product, id: `${serviceProductId(product.id)}${SERVICE_SEPARATOR}${lineId}`, isFinancialService: true,
    serviceAmount: roundQuantity(principal), commissionAmount: roundQuantity(commission),
    price: addQuantity(principal, commission), cost: roundQuantity(principal),
    isOpenPrice: false, hasSubUnits: false, price2: undefined, price3: undefined,
    // The entered amount is the amount to collect, not a taxable merchandise price.
    taxRate: 0,
  };
}

/** Principal is money collected for the service, never kiosk earnings. */
export function servicePrincipalTotal(sales: import('@/types/pos').Sale[]): number {
  return roundQuantity(sales.filter(s => s.status !== 'cancelled').reduce((sum, sale) => sum + sale.items.reduce((total, item) => total + (serviceAmounts(item).serviceAmount ?? 0) * item.quantity, 0), 0));
}
