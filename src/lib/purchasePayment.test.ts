import { describe, expect, it } from 'bun:test';
import { getPurchasePaymentPreview } from './purchasePayment';

describe('purchase supplier payment rules', () => {
  it('partial 100 paid 30 adds 70 debt and uses no credit', () => {
    const p = getPurchasePaymentPreview(100, 30, { debtBalance: 0, creditBalance: 0 });
    expect(p).toMatchObject({ remaining: 70, overpaid: 0, debtAdded: 70, resultingDebt: 70, resultingCredit: 0 });
  });

  it('credit 100 paid 0 adds 100 debt and no cash movement', () => {
    const p = getPurchasePaymentPreview(100, 0, { debtBalance: 0, creditBalance: 0 });
    expect(p).toMatchObject({ paidAmount: 0, debtAdded: 100, resultingDebt: 100, resultingCredit: 0 });
  });

  it('paid 100 paid 100 leaves both supplier balances unchanged', () => {
    const p = getPurchasePaymentPreview(100, 100, { debtBalance: 0, creditBalance: 0 });
    expect(p).toMatchObject({ remaining: 0, overpaid: 0, debtAdded: 0, creditAdded: 0, resultingDebt: 0, resultingCredit: 0 });
  });

  it('overpayment 130 on 100 reduces previous debt 200 to 170', () => {
    const p = getPurchasePaymentPreview(100, 130, { debtBalance: 200, creditBalance: 0 });
    expect(p).toMatchObject({ overpaid: 30, debtReduction: 30, creditAdded: 0, resultingDebt: 170, resultingCredit: 0 });
  });

  it('overpayment 150 on 100 clears debt 20 and creates credit 30', () => {
    const p = getPurchasePaymentPreview(100, 150, { debtBalance: 20, creditBalance: 0 });
    expect(p).toMatchObject({ overpaid: 50, debtReduction: 20, creditAdded: 30, resultingDebt: 0, resultingCredit: 30 });
  });

  it('uses supplier credit before adding new debt', () => {
    const p = getPurchasePaymentPreview(100, 0, { debtBalance: 0, creditBalance: 30 });
    expect(p).toMatchObject({ creditUsed: 30, debtAdded: 70, resultingDebt: 70, resultingCredit: 0 });
  });

  it('does not produce a negative balance for an overpayment without supplier', () => {
    const p = getPurchasePaymentPreview(100, 150);
    expect(p.resultingDebt).toBe(0);
    expect(p.resultingCredit).toBe(50);
  });
});
