import { categories } from '@/data/sampleData';
import { EXPENSE_CATEGORIES, type Expense } from '@/types/pos';

export type CategoryKind = 'product' | 'expense';
export interface ManagedCategory {
  id: string; key: string; name_ar: string; name_fr: string; icon: string;
  sort_order: number; is_active: boolean;
}
export type CategoryDraft = Pick<ManagedCategory, 'name_ar' | 'name_fr' | 'icon' | 'sort_order' | 'is_active'>;
export const defaultProductCategories: ManagedCategory[] = categories.map((c, i) => ({
  id: c.id, key: c.id, name_ar: c.nameAr, name_fr: ['Quotidien', 'Boissons', 'Tabac', 'Scolaire', 'Huiles', 'Services'][i], icon: c.icon, sort_order: i + 1, is_active: true,
}));
export const defaultExpenseCategories: ManagedCategory[] = EXPENSE_CATEGORIES.map((c, i) => ({
  id: c.id, key: c.id, name_ar: c.label, name_fr: c.labelFr, icon: c.icon, sort_order: i + 1, is_active: true,
}));
export function categoryName(c: ManagedCategory, language: string) { return language === 'fr' ? c.name_fr : c.name_ar; }
export function validateCategory(draft: CategoryDraft) {
  return draft.name_ar.trim().length > 0 && draft.name_ar.trim().length <= 100 && draft.name_fr.trim().length > 0 && draft.name_fr.trim().length <= 100 && draft.icon.trim().length > 0 && draft.icon.trim().length <= 16 && Number.isInteger(draft.sort_order);
}
/** Include inactive and unrecognized historical categories, never lose expense totals. */
export function expenseCategoryTotals(expenses: Expense[], list: ManagedCategory[]) {
  const totals = new Map<string, number>();
  for (const e of expenses) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  return [...totals].map(([key, total]) => ({
    ...(list.find(c => c.key === key) ?? { id: key, key, name_ar: key, name_fr: key, icon: '📋', sort_order: 0, is_active: false }), total,
  }));
}
