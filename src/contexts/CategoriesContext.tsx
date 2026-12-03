import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';
import { loadCache, saveCache } from '@/lib/offlineCache';
import { fetchAllPaginated } from '@/lib/supabaseHelpers';
import { defaultProductCategories, defaultExpenseCategories, validateCategory, type CategoryKind, type CategoryDraft, type ManagedCategory } from '@/lib/categories';

interface CategoryLists { product: ManagedCategory[]; expense: ManagedCategory[] }
interface CategoryStore extends CategoryLists {
  canManage: boolean; loading: boolean; failed: boolean;
  save: (kind: CategoryKind, draft: CategoryDraft, existing?: ManagedCategory) => Promise<void>;
  remove: (kind: CategoryKind, category: ManagedCategory) => Promise<void>;
  refresh: () => Promise<void>;
}
const Context = createContext<CategoryStore | null>(null);
const tableFor = (kind: CategoryKind) => kind === 'product' ? 'product_categories' : 'expense_categories';
export function CategoriesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const queryKey = ['pos-categories', user?.id];
  const query = useQuery({
    queryKey, enabled: !!user, staleTime: 30000,
    queryFn: async (): Promise<CategoryLists> => {
      if (!user) return { product: [], expense: [] };
      const cached = await loadCache<CategoryLists>('categories', user.id);
      if (!navigator.onLine) return cached?.data ?? { product: defaultProductCategories, expense: defaultExpenseCategories };
      const [product, expense] = await Promise.all(['product', 'expense'].map(kind => fetchAllPaginated<ManagedCategory>((from, to) => supabase.from(tableFor(kind as CategoryKind)).select('*').eq('user_id', user.id).order('sort_order').order('id').range(from, to))));
      if (product.error || expense.error) {
        if (cached) return cached.data;
        throw product.error || expense.error;
      }
      const data = { product: product.data, expense: expense.data };
      await saveCache('categories', user.id, data);
      return data;
    },
  });
  const roles = useQuery({ queryKey: ['category-permissions', user?.id], enabled: !!user, queryFn: async () => {
    if (!user) return false;
    const [a, m] = await Promise.all(['admin', 'manager'].map(role => supabase.rpc('has_role', { _user_id: user.id, _role: role as 'admin' | 'manager' })));
    return a.data === true || m.data === true;
  } });
  const refresh = async () => { await client.invalidateQueries({ queryKey }); };
  useEffect(() => {
    const onOnline = () => { void client.invalidateQueries({ queryKey: ['pos-categories'] }); };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [client]);
  const value: CategoryStore = {
    product: query.data?.product ?? defaultProductCategories,
    expense: query.data?.expense ?? defaultExpenseCategories,
    canManage: roles.data === true, loading: query.isLoading, failed: query.isError,
    refresh,
    save: async (kind, draft, existing) => {
      if (!user || !roles.data) throw new Error('permission');
      if (!navigator.onLine) throw new Error('offline');
      if (!validateCategory(draft)) throw new Error('invalid');
      const fields = { ...draft, name_ar: draft.name_ar.trim(), name_fr: draft.name_fr.trim(), icon: draft.icon.trim() };
      const request = existing
        ? supabase.from(tableFor(kind)).update(fields).eq('user_id', user.id).eq('id', existing.id)
        : supabase.from(tableFor(kind)).insert({ ...fields, user_id: user.id, key: crypto.randomUUID() });
      const { error } = await request.select('id').single();
      if (error) throw error;
      await refresh();
    },
    remove: async (kind, category) => {
      if (!user || !roles.data) throw new Error('permission');
      if (!navigator.onLine) throw new Error('offline');
      const { error } = await supabase.from(tableFor(kind)).delete().eq('user_id', user.id).eq('id', category.id).select('id').single();
      if (error) throw error;
      await refresh();
    },
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useCategories() {
  const value = useContext(Context);
  if (!value) throw new Error('CategoriesProvider missing');
  const productCategories = useMemo(() => value.product.map(c => ({ ...c, id: c.key, name: c.name_fr, nameAr: c.name_ar, color: 'bg-secondary' })), [value.product]);
  const expenseCategories = useMemo(() => value.expense.map(c => ({ ...c, id: c.key, label: c.name_ar, labelFr: c.name_fr })), [value.expense]);
  return { ...value, productCategories, expenseCategories };
}
