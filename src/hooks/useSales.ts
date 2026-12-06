import { isFinancialService, serviceAmounts, serviceProductId } from '@/lib/financialService';
import { completedSales } from '@/lib/saleStatus';
import { triggerRevalidate, subscribeRevalidate } from '@/lib/cacheRevalidate';
import { baseId, isSubId, SUB_SUFFIX } from '@/lib/subUnits';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Sale, CartItem, Customer } from '@/types/pos';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { fetchAllPaginated } from '@/lib/supabaseHelpers';
import { tx } from '@/i18n/t';
import { enqueueSale, isNetworkError } from '@/lib/offlineQueue';
import { emitOfflineStockDeltas } from '@/lib/offlineCache';

export const useSales = () => {
  const { user } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch sales from Supabase
  useEffect(() => {
    if (!user) {
      setSales([]);
      setLoading(false);
      return;
    }

    const fetchSales = async () => {
      setLoading(true);
      const { data, error } = await fetchAllPaginated<any>(
        (from, to) => supabase.from('sales').select('*, sale_items (*)').order('created_at', { ascending: false }).range(from, to)
      );

      if (error) {
        console.error('Error fetching sales:', error);
        toast.error(tx('errors.loadSales'));
      } else {
        const mappedSales: Sale[] = data.map(s => ({
          id: s.id,
          items: (s.sale_items || []).map((item: { product_id: string | null; product_name: string; price: number; quantity: number; quantity_decimal?: number; product_unit?: string; is_sub_unit?: boolean; discount: number; tax_rate?: number; is_financial_service?: boolean; service_amount?: number | null; commission_amount?: number | null }) => ({
            product: {
              id: item.product_id ? item.product_id + (item.is_sub_unit ? SUB_SUFFIX : '') : '',
              isFinancialService: !!item.is_financial_service,
              cost: item.service_amount != null ? Number(item.service_amount) : undefined,
              name: item.product_name,
              nameAr: item.product_name,
              price: Number(item.price),
              category: '',
              stock: 0,
              unit: item.product_unit || '',
              lowStockAlert: 0,
              taxRate: item.tax_rate != null ? Number(item.tax_rate) : 0.19,
            },
            serviceAmount: item.service_amount != null ? Number(item.service_amount) : undefined,
            commissionAmount: item.commission_amount != null ? Number(item.commission_amount) : undefined,
            quantity: Number(item.quantity_decimal ?? item.quantity),
            discount: Number(item.discount)
          })),
          subtotal: Number(s.subtotal),
          tax: Number(s.tax),
          discount: Number(s.discount),
          total: Number(s.total),
          paymentMethod: s.payment_method as 'cash' | 'credit',
          customerId: s.customer_id || undefined,
          createdAt: new Date(s.created_at),
          invoiceNumber: s.invoice_number ?? null,
          fiscalStamp: s.fiscal_stamp != null ? Number(s.fiscal_stamp) : 0,
          taxBreakdown: (s.tax_breakdown as Record<string, { base: number; tax: number }>) || undefined,
          status: s.status === 'cancelled' ? 'cancelled' : 'completed',
          cancellationReason: s.cancellation_reason ?? null,
          cancelledAt: s.cancelled_at ? new Date(s.cancelled_at) : null,
        }));

        setSales(mappedSales);
      }
      setLoading(false);
    };

    fetchSales();
    const unsubscribe = subscribeRevalidate(fetchSales);

    // Subscribe to realtime changes
    const channel = supabase
      .channel('sales-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, () => {
        fetchSales();
      })
      .subscribe();

    return () => {
      unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [user]);

  const createSale = useCallback(async (
    items: CartItem[],
    subtotal: number,
    tax: number,
    discount: number,
    total: number,
    paymentMethod: 'cash' | 'credit',
    customer?: Customer,
    options?: {
      pointsToRedeem?: number;
      autoAddToCashbox?: boolean;
      pointsPerDinar?: number;
    }
  ): Promise<{ sale: Sale; pointsEarned: number; invoiceNumber?: number; fiscalStamp?: number; taxBreakdown?: Record<string, { base: number; tax: number }> } | null> => {
    if (!user || items.length === 0) return null;

    const payload = items.map(item => ({
      product_id: item.product.id ? baseId(serviceProductId(item.product.id)) : null,
      is_financial_service: isFinancialService(item.product),
      service_amount: serviceAmounts(item).serviceAmount,
      commission_amount: serviceAmounts(item).commissionAmount,
      sub_unit: isSubId(item.product.id || ''),
      product_name: item.product.nameAr || item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      discount: item.discount || 0,
      tax_rate: item.product.taxRate ?? 0.19,
    }));

    const rpcArgs = {
      p_items: payload,
      p_subtotal: subtotal,
      p_tax: tax,
      p_discount: discount,
      p_total: total,
      p_payment_method: paymentMethod,
      p_customer_id: customer?.id ?? null,
      p_points_to_redeem: options?.pointsToRedeem ?? 0,
      p_auto_add_to_cashbox: options?.autoAddToCashbox ?? false,
      p_points_per_dinar: options?.pointsPerDinar ?? 1,
    };

    // Offline path: queue the sale locally and confirm it to the cashier.
    const queueOffline = () => {
      const entry = enqueueSale(user.id, rpcArgs as never);
      const offlineSale: Sale = {
        id: entry.localId,
        items: [...items],
        subtotal,
        tax,
        discount,
        total,
        paymentMethod,
        customerId: customer?.id,
        createdAt: new Date(),
        invoiceNumber: null,
        fiscalStamp: 0,
        pendingSync: true,
      };
      setSales(prev => [offlineSale, ...prev]);
      // Reflect the sold quantities on the locally cached stock right away.
      emitOfflineStockDeltas(
        items
          .filter(i => !!i.product?.id && !isSubId(i.product.id))
          .map(i => isFinancialService(i.product)
            ? { productId: serviceProductId(i.product.id), quantity: serviceAmounts(i).serviceAmount ?? 0 }
            : { productId: i.product.id, quantity: i.quantity }),
      );
      toast.success(tx('offline.saleQueued'));
      return {
        sale: offlineSale,
        pointsEarned: 0,
        invoiceNumber: undefined,
        fiscalStamp: undefined,
        taxBreakdown: undefined,
        offline: true,
      };
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return queueOffline();
    }

    const { data, error } = await supabase.rpc('process_sale', rpcArgs);

    if (error) {
      if (isNetworkError(error)) {
        return queueOffline();
      }
      console.error('Error creating sale:', error);
      const msg = error.message || '';
      if (msg.includes('CREDIT_LIMIT_EXCEEDED')) {
        toast.error(tx('errors.creditLimitExceeded'));
      } else {
        toast.error(msg || tx('errors.recordSale'));
      }
      return null;
    }

    const result = data as {
      sale_id: string;
      points_earned: number;
      total: number;
      invoice_number?: number;
      fiscal_stamp?: number;
      tax_breakdown?: Record<string, { base: number; tax: number }>;
    };

    const newSale: Sale = {
      id: result.sale_id,
      items: [...items],
      subtotal,
      tax,
      discount,
      total: result.total ?? total,
      paymentMethod,
      customerId: customer?.id,
      createdAt: new Date(),
      invoiceNumber: result.invoice_number ?? null,
      fiscalStamp: result.fiscal_stamp ?? 0,
      taxBreakdown: result.tax_breakdown,
    };

    setSales(prev => [newSale, ...prev]);
    return {
      sale: newSale,
      pointsEarned: result.points_earned,
      invoiceNumber: result.invoice_number,
      fiscalStamp: result.fiscal_stamp,
      taxBreakdown: result.tax_breakdown,
    };
  }, [user]);

  const cancelSale = useCallback(async (saleId: string, reason: string): Promise<boolean> => {
    if (!navigator.onLine || saleId.startsWith('offline')) { toast.error(tx('cancelSale.needOnline')); return false; }
    const { error } = await supabase.rpc('cancel_sale', { p_sale_id: saleId, p_reason: reason });
    if (error) {
      const msg = error.message || '';
      if (msg.includes('Insufficient permissions')) toast.error(tx('cancelSale.noPermission'));
      else if (msg.includes('SALE_ALREADY_CANCELLED')) toast.error(tx('cancelSale.already'));
      else if (msg.includes('LEGACY_POINTS_UNKNOWN')) toast.error(tx('cancelSale.legacyPoints'));
      else if (msg.includes('POINTS_ALREADY_SPENT')) toast.error(tx('cancelSale.spentPoints'));
      else if (msg.includes('CREDIT_ALREADY_PAID')) toast.error(tx('cancelSale.paidCredit'));
      else toast.error(tx('cancelSale.failed'));
      return false;
    }
    setSales(prev => prev.map(s => s.id === saleId
      ? { ...s, status: 'cancelled', cancellationReason: reason, cancelledAt: new Date() }
      : s));
    triggerRevalidate();
    toast.success(tx('cancelSale.done'));
    return true;
  }, []);

  // Reports and totals only use completed sales; cancelled ones stay listed in allSales.
  const activeSales = useMemo(() => completedSales(sales), [sales]);

  return {
    sales: activeSales,
    allSales: sales,
    cancelSale,
    createSale,
    loading
  };
};
