import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { fetchAllPaginated } from '@/lib/supabaseHelpers';
import { subscribeRevalidate } from '@/lib/cacheRevalidate';
import { ProfitDay, sumProfitDays, tunisDay, FrozenProfitItem } from '@/lib/profitView';

export function useProfitView(from: Date, to: Date) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [online, setOnline] = useState(navigator.onLine);
  const start = tunisDay(from), end = tunisDay(to);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update); window.addEventListener('offline', update);
    const stop = subscribeRevalidate(() => { void client.invalidateQueries({ queryKey: ['profit-view', user?.id] }); void client.invalidateQueries({ queryKey: ['profit-details', user?.id] }); });
    return () => { stop(); window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, [client, user?.id]);
  const query = useQuery({
    queryKey: ['profit-view', user?.id, start, end], enabled: !!user && online,
    staleTime: 0, retry: false,
    queryFn: async () => {
      const { data, error } = await fetchAllPaginated<ProfitDay>((a, b) => supabase.from('v_profit_by_day').select('*').eq('user_id', user!.id).gte('day', start).lte('day', end).order('day').range(a, b));
      if (error) throw error;
      return data;
    },
  });
  return { days: query.data ?? [], totals: sumProfitDays(query.data ?? []), ready: query.data !== undefined, loading: query.isFetching, error: query.isError, estimated: !online || query.isError, updatedAt: query.dataUpdatedAt };
}

export function useFrozenProfitItems(from: Date, to: Date) {
  const { user } = useAuth();
  const start = tunisDay(from), end = tunisDay(to);
  const next = new Date(`${end}T00:00:00+01:00`); next.setUTCDate(next.getUTCDate() + 1);
  return useQuery({ queryKey: ['profit-details', user?.id, start, end], enabled: !!user && navigator.onLine, retry: false, staleTime: 0,
    queryFn: async () => {
      const { data, error } = await fetchAllPaginated<FrozenProfitItem>((a, b) => supabase.from('sale_items').select('id,product_id,product_name,quantity,quantity_decimal,total,is_financial_service,service_amount,commission_amount,cost_total_snapshot,sales!inner(id,invoice_number,customer_id,created_at,status)').eq('sales.user_id', user!.id).neq('sales.status', 'cancelled').gte('sales.created_at', `${start}T00:00:00+01:00`).lt('sales.created_at', next.toISOString()).order('id').range(a, b));
      if (error) throw error;
      return data;
    },
  });
}