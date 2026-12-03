import { describe, it, expect } from 'bun:test';
import { expenseCategoryTotals, validateCategory, type ManagedCategory } from './categories';
const custom: ManagedCategory = { id: '1', key: 'fuel', name_ar: 'وقود', name_fr: 'Carburant', icon: '🚗', sort_order: 1, is_active: false };
const expense = (category: string, amount: number) => ({ id: category, amount, category, description: '', date: new Date(), createdAt: new Date() });
describe('dynamic categories', () => {
  it('includes custom and inactive categories in historic expense totals', () => {
    const rows = expenseCategoryTotals([expense('fuel', 12.125), expense('fuel', 3.5)], [custom]);
    expect(rows[0].total).toBe(15.625);
    expect(rows[0].name_fr).toBe('Carburant');
  });
  it('preserves unrecognized imported category totals', () => {
    const rows = expenseCategoryTotals([expense('municipality', 20), expense('fuel', 5)], [custom]);
    expect(rows.reduce((s, r) => s + r.total, 0)).toBe(25);
    expect(rows.find(r => r.key === 'municipality')?.total).toBe(20);
  });
  it('requires both bilingual names', () => {
    expect(validateCategory({ ...custom, name_ar: ' ' })).toBe(false);
    expect(validateCategory({ ...custom, name_fr: '' })).toBe(false);
    expect(validateCategory(custom)).toBe(true);
  });
});
