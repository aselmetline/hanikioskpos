/** Amounts come from v_profit_by_day, never from purchases or current product cost. */
export interface ProfitDay {
  day: string;
  user_id: string;
  revenue: number;
  goods_revenue: number;
  goods_cost: number;
  goods_profit: number;
  service_revenue: number;
  service_principal: number;
  service_commission: number;
  gross_profit: number;
  expenses: number;
  net_profit: number;
  items_missing_cost: number;
}
export const profitRound = (n: number) => Math.round((n + Number.EPSILON) * 1000) / 1000;
export function tunisDay(date: Date | string): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Tunis', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(date));
  const part = (type: string) => parts.find(p => p.type === type)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export function sumProfitDays(days: ProfitDay[]) {
  const sum = (key: keyof ProfitDay) => profitRound(days.reduce((n, d) => n + Number(d[key] ?? 0), 0));
  return { revenue: sum('revenue'), goodsRevenue: sum('goods_revenue'), goodsCost: sum('goods_cost'), goodsProfit: sum('goods_profit'), commission: sum('service_commission'), principal: sum('service_principal'), grossProfit: sum('gross_profit'), expenses: sum('expenses'), netProfit: sum('net_profit'), missingCost: sum('items_missing_cost') };
}
export type ProfitTotals = ReturnType<typeof sumProfitDays>;

export interface FrozenProfitItem {
  id: string; product_id: string | null; product_name: string;
  quantity: number; quantity_decimal: number | null; total: number;
  is_financial_service: boolean; service_amount: number | null; commission_amount: number | null;
  cost_total_snapshot: number | null;
  sales: { id: string; invoice_number: number | null; customer_id: string | null; created_at: string; status: string };
}
export function frozenFigures(item: FrozenProfitItem) {
  const revenue = Number(item.total);
  const cost = item.is_financial_service ? Number(item.service_amount ?? 0) : Number(item.cost_total_snapshot ?? 0);
  const profit = item.is_financial_service ? Number(item.commission_amount ?? revenue - cost) : revenue - cost;
  return { revenue, cost, profit };
}

export function profitMonthRange(month: string) {
  const [year, m] = month.split('-').map(Number);
  const next = `${m === 12 ? year + 1 : year}-${String(m === 12 ? 1 : m + 1).padStart(2, '0')}-01T00:00:00+01:00`;
  return { from: new Date(`${month}-01T00:00:00+01:00`), to: new Date(new Date(next).getTime() - 1) };
}

/** Carry sub-millime remainders so rounded displayed groups retain the exact rounded total. */
export function roundProfitGroups<T extends { profit: number }>(rows: T[]): T[] {
  let raw = 0, rounded = 0;
  return rows.map(row => {
    raw += row.profit;
    const next = profitRound(raw);
    const profit = profitRound(next - rounded);
    rounded = next;
    return { ...row, profit };
  });
}