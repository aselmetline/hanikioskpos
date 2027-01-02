import { addQuantity, roundQuantity } from '@/lib/quantity';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Purchase, PurchaseItem, Product, PurchasePaymentStatus } from '@/types/pos';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { fetchAllPaginated } from '@/lib/supabaseHelpers';
import { tx } from '@/i18n/t';
import { roundMoney } from '@/lib/purchasePayment';

export const usePurchases = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [currentItems, setCurrentItems] = useState<PurchaseItem[]>([]);
  const [invoiceNumber, setInvoiceNumber] = useState('1');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setPurchases([]);
      setLoading(false);
      return;
    }

    const fetchPurchases = async () => {
      setLoading(true);
      const { data, error } = await fetchAllPaginated<Record<string, unknown>>(
        (from, to) => supabase.from('purchases').select('*, purchase_items (*), suppliers (name)').eq('user_id', user.id).order('created_at', { ascending: false }).range(from, to)
      );

      if (error) {
        console.error('Error fetching purchases:', error);
        toast.error(tx('errors.loadPurchases'));
      } else {
        const mappedPurchases: Purchase[] = data.map(p => {
          const items = p.purchase_items as Array<Record<string, unknown>> | null;
          const supplier = p.suppliers as Record<string, unknown> | null;
          return {
            id: String(p.id),
            invoiceNumber: String(p.invoice_number),
            invoiceDate: new Date(String(p.invoice_date)),
            items: (items || []).map((item) => ({
              product: {
                id: item.product_id ? String(item.product_id) : '',
                name: String(item.product_name),
                nameAr: String(item.product_name),
                price: 0,
                category: '',
                stock: 0,
                unit: String(item.product_unit || ''),
                lowStockAlert: 0
              },
              cost: Number(item.cost),
              quantity: Number(item.quantity_decimal ?? item.quantity),
              total: Number(item.total)
            })),
            total: Number(p.total),
            paymentStatus: (p.payment_status as PurchasePaymentStatus) || 'paid',
            paidAmount: Number(p.paid_amount || 0),
            supplierId: p.supplier_id ? String(p.supplier_id) : undefined,
            supplierName: supplier ? String(supplier.name) : undefined,
            createdAt: new Date(String(p.created_at))
          };
        });

        setPurchases(mappedPurchases);

        if (data.length > 0) {
          const maxNumber = Math.max(...data.map(p => parseInt(String(p.invoice_number)) || 0));
          setInvoiceNumber((maxNumber + 1).toString());
        }
      }
      setLoading(false);
    };

    fetchPurchases();

    const channel = supabase
      .channel('purchases-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'purchases' }, () => {
        fetchPurchases();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const addItemToPurchase = useCallback((product: Product, cost: number, quantity: number) => {
    if (!Number.isFinite(quantity) || quantity <= 0) return;
    quantity = roundQuantity(quantity);
    const existingIndex = currentItems.findIndex(item => item.product.id === product.id);
    
    if (existingIndex >= 0) {
      setCurrentItems(prev => prev.map((item, index) => 
        index === existingIndex 
          ? { ...item, quantity: addQuantity(item.quantity, quantity), total: roundQuantity(addQuantity(item.quantity, quantity) * item.cost) }
          : item
      ));
    } else {
      const newItem: PurchaseItem = { product, cost, quantity, total: roundQuantity(cost * quantity) };
      setCurrentItems(prev => [...prev, newItem]);
    }
  }, [currentItems]);

  const updateItemQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isFinite(quantity)) return;
    quantity = roundQuantity(quantity);
    if (quantity <= 0) {
      setCurrentItems(prev => prev.filter(item => item.product.id !== productId));
      return;
    }
    setCurrentItems(prev => prev.map(item =>
      item.product.id === productId ? { ...item, quantity, total: roundQuantity(item.cost * quantity) } : item
    ));
  }, []);

  const updateItemCost = useCallback((productId: string, cost: number) => {
    setCurrentItems(prev => prev.map(item =>
      item.product.id === productId ? { ...item, cost, total: roundQuantity(cost * item.quantity) } : item
    ));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setCurrentItems(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  const clearCurrentItems = useCallback(() => {
    setCurrentItems([]);
  }, []);

  const savePurchase = useCallback(async (
    invoiceDate: Date,
    supplierId?: string,
    paymentStatus: PurchasePaymentStatus = 'paid',
    paidAmount?: number,
  ): Promise<Purchase | null> => {
    if (!user || currentItems.length === 0) return null;

    const total = roundMoney(currentItems.reduce((sum, item) => sum + item.total, 0));
    const normalizedPaidAmount = roundMoney(paidAmount ?? (paymentStatus === 'paid' ? total : 0));

    const insertData: Record<string, unknown> = {
      user_id: user.id,
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate.toISOString().split('T')[0],
      total,
      payment_status: paymentStatus,
      paid_amount: normalizedPaidAmount,
    };
    if (supplierId) insertData.supplier_id = supplierId;

    const { data: purchaseData, error: purchaseError } = await supabase
      .from('purchases')
      .insert(insertData as { user_id: string; invoice_number: string; invoice_date: string; total: number; supplier_id?: string; payment_status: PurchasePaymentStatus; paid_amount: number })
      .select()
      .single();

    if (purchaseError) {
      console.error('Error saving purchase:', purchaseError);
      toast.error(tx('errors.savePurchase'));
      return null;
    }

    const purchaseItems = currentItems.map(item => ({
      purchase_id: purchaseData.id,
      product_id: item.product.id,
      product_name: item.product.nameAr || item.product.name,
      cost: item.cost,
      quantity_decimal: item.quantity,
      product_unit: item.product.unit,
      total: item.total
    }));

    const { error: itemsError } = await supabase.from('purchase_items').insert(purchaseItems);
    if (itemsError) console.error('Error saving purchase items:', itemsError);

    const newPurchase: Purchase = {
      id: purchaseData.id,
      invoiceNumber: purchaseData.invoice_number,
      invoiceDate: new Date(purchaseData.invoice_date),
      items: [...currentItems],
      total,
      supplierId: supplierId,
      paymentStatus,
      paidAmount: normalizedPaidAmount,
      createdAt: new Date(purchaseData.created_at)
    };

    setPurchases(prev => [newPurchase, ...prev]);
    setInvoiceNumber((parseInt(invoiceNumber) + 1).toString());
    clearCurrentItems();

    toast.success(tx('errors.purchaseSaved'));
    return newPurchase;
  }, [user, currentItems, invoiceNumber, clearCurrentItems]);

  const deletePurchase = useCallback(async (id: string) => {
    if (!user) return;
    // The parent delete cascades items and lets the purchase triggers reverse every effect.
    const { error } = await supabase.from('purchases').delete().eq('id', id).eq('user_id', user.id);
    if (error) {
      toast.error(tx('errors.deletePurchase'));
      return;
    }
    setPurchases(prev => prev.filter(p => p.id !== id));
    toast.success(tx('errors.purchaseDeleted'));
  }, [user]);

  const updatePurchase = useCallback(async (
    id: string,
    items: PurchaseItem[],
    invoiceDate: Date,
    supplierId?: string,
    paymentStatus?: PurchasePaymentStatus,
    paidAmount?: number,
  ): Promise<boolean> => {
    if (!user || items.length === 0) return false;
    const total = roundMoney(items.reduce((s, it) => s + it.total, 0));
    const existing = purchases.find(p => p.id === id);
    const nextStatus = paymentStatus ?? existing?.paymentStatus ?? 'paid';
    const nextPaidAmount = roundMoney(paidAmount ?? (nextStatus === 'paid' ? total : nextStatus === 'credit' ? 0 : existing?.paidAmount ?? 0));

    const { error: upErr } = await supabase
      .from('purchases')
      .update({
        invoice_date: invoiceDate.toISOString().split('T')[0],
        supplier_id: supplierId || null,
        total,
        payment_status: nextStatus,
        paid_amount: nextPaidAmount,
      })
      .eq('id', id);
    if (upErr) { toast.error(tx('errors.updatePurchase')); return false; }

    await supabase.from('purchase_items').delete().eq('purchase_id', id);
    const rows = items.map(item => ({
      purchase_id: id,
      product_id: item.product.id,
      product_name: item.product.nameAr || item.product.name,
      cost: item.cost,
      quantity_decimal: item.quantity,
      product_unit: item.product.unit,
      total: item.total,
    }));
    const { error: itemsErr } = await supabase.from('purchase_items').insert(rows);
    if (itemsErr) { toast.error(tx('errors.updatePurchaseItems')); return false; }

    setPurchases(prev => prev.map(p => p.id === id ? {
      ...p,
      invoiceDate,
      supplierId,
      items: [...items],
      total,
      paymentStatus: nextStatus,
      paidAmount: nextPaidAmount,
    } : p));
    toast.success(tx('errors.purchaseUpdated'));
    return true;
  }, [user, purchases]);

  const currentTotal = useMemo(() => {
    return currentItems.reduce((sum, item) => sum + item.total, 0);
  }, [currentItems]);

  return {
    purchases,
    currentItems,
    currentTotal,
    invoiceNumber,
    setInvoiceNumber,
    addItemToPurchase,
    updateItemQuantity,
    updateItemCost,
    removeItem,
    clearCurrentItems,
    savePurchase,
    updatePurchase,
    deletePurchase,
    loading
  };
};

