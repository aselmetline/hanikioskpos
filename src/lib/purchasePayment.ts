import { roundQuantity } from './quantity';

export type PurchasePaymentStatus = 'paid' | 'credit' | 'partial';

export interface SupplierPaymentBalance {
  debtBalance: number;
  creditBalance: number;
}

export interface PurchasePaymentPreview {
  total: number;
  paidAmount: number;
  remaining: number;
  overpaid: number;
  creditUsed: number;
  debtAdded: number;
  debtReduction: number;
  creditAdded: number;
  resultingDebt: number;
  resultingCredit: number;
}

export const roundMoney = (value: number) => roundQuantity(Number.isFinite(value) ? value : 0);

/**
 * Mirrors the purchase trigger for the entry preview. It never writes anything.
 * The supplier balances are the balances before this invoice is applied.
 */
export function getPurchasePaymentPreview(
  total: number,
  paidAmount: number,
  supplier?: SupplierPaymentBalance,
): PurchasePaymentPreview {
  const normalizedTotal = roundMoney(Math.max(0, total));
  const paid = roundMoney(Math.max(0, paidAmount));
  const remaining = roundMoney(Math.max(normalizedTotal - paid, 0));
  const overpaid = roundMoney(Math.max(paid - normalizedTotal, 0));
  const currentDebt = roundMoney(Math.max(0, supplier?.debtBalance ?? 0));
  const currentCredit = roundMoney(Math.max(0, supplier?.creditBalance ?? 0));
  const creditUsed = roundMoney(Math.min(remaining, currentCredit));
  const debtAdded = roundMoney(remaining - creditUsed);
  const debtReduction = roundMoney(Math.min(overpaid, currentDebt));
  const creditAdded = roundMoney(overpaid - debtReduction);

  return {
    total: normalizedTotal,
    paidAmount: paid,
    remaining,
    overpaid,
    creditUsed,
    debtAdded,
    debtReduction,
    creditAdded,
    resultingDebt: roundMoney(currentDebt + debtAdded - debtReduction),
    resultingCredit: roundMoney(currentCredit - creditUsed + creditAdded),
  };
}
