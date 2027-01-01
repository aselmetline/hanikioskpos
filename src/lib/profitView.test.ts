import { describe, expect, it } from 'bun:test';
import { frozenFigures, profitMonthRange, profitRound, roundProfitGroups, sumProfitDays, tunisDay, type FrozenProfitItem, type ProfitDay } from './profitView';

const item = { total: 20, cost_total_snapshot: 12, is_financial_service: false, quantity: 1, quantity_decimal: 1 } as FrozenProfitItem;
describe('authoritative profit', () => {
  it('uses frozen total cost, never a catalogue cost or a purchase total', () => {
    expect(frozenFigures(item)).toEqual({ revenue: 20, cost: 12, profit: 8 });
  });
  it('uses only service commission and does not multiply principal by quantity', () => {
    expect(frozenFigures({ ...item, total: 51.5, quantity_decimal: 2, is_financial_service: true, service_amount: 50, commission_amount: 1.5 })).toEqual({ revenue: 51.5, cost: 50, profit: 1.5 });
  });
  it('sums net profit directly from the view even when revenue contains principal', () => {
    const days = [{ revenue: 71.5, goods_cost: 12, goods_profit: 8, service_commission: 1.5, expenses: 2, net_profit: 7.5 }] as ProfitDay[];
    expect(sumProfitDays(days).netProfit).toBe(7.5);
  });
  it('details minus a separate expense deduction reconcile to net profit', () => {
    const goods = frozenFigures(item).profit;
    const service = frozenFigures({ ...item, total: 51.5, is_financial_service: true, service_amount: 50, commission_amount: 1.5 }).profit;
    expect(profitRound(goods + service - 2)).toBe(7.5);
  });
  it('carries fractional snapshot-cost remainders across displayed groups', () => {
    const rows = roundProfitGroups([{ profit: 0.3334 }, { profit: 0.3334 }, { profit: 0.3334 }]);
    expect(rows.map(r => r.profit)).toEqual([0.333, 0.334, 0.333]);
    expect(profitRound(rows.reduce((n, r) => n + r.profit, 0))).toBe(1);
  });
  it('uses the entire December month in Tunisia including the last day', () => {
    const range = profitMonthRange('2026-12');
    expect(range.from.toISOString()).toBe('2026-11-30T23:00:00.000Z');
    expect(range.to.toISOString()).toBe('2026-12-31T22:59:59.999Z');
  });
  it('groups a UTC boundary by the Tunisia business day', () => {
    expect(tunisDay('2026-12-31T23:30:00Z')).toBe('2027-01-01');
  });
});