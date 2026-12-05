import { isFinancialService } from '@/lib/financialService';
import { addQuantity, roundQuantity } from '@/lib/quantity';
import { useState, useCallback, useMemo } from 'react';
import { CartItem, Product } from '@/types/pos';

export function useCart(defaultTaxRate: number = 0.19, taxEnabled: boolean = true) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [globalDiscount, setGlobalDiscount] = useState(0);

  const addItem = useCallback((product: Product, quantity: number = 1) => {
    if (!Number.isFinite(quantity) || quantity <= 0) return;
    const service = isFinancialService(product);
    quantity = service ? 1 : roundQuantity(Math.min(quantity, product.stock));
    if (service && (product.serviceAmount == null || product.commissionAmount == null)) return;
    if (quantity <= 0) return;
    setItems(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: service ? 1 : Math.min(product.stock, addQuantity(updated[existingIndex].quantity, quantity))
        };
        return updated;
      }
      return [...prev, { product, quantity, discount: 0, serviceAmount: product.serviceAmount, commissionAmount: product.commissionAmount }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isFinite(quantity)) return;
    quantity = roundQuantity(quantity);
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems(prev => prev.map(item =>
      item.product.id === productId && !isFinancialService(item.product) ? { ...item, quantity: Math.min(quantity, item.product.stock) } : item
    ));
  }, [removeItem]);

  const updateItemDiscount = useCallback((productId: string, discount: number) => {
    setItems(prev => prev.map(item =>
      item.product.id === productId && !isFinancialService(item.product) ? { ...item, discount } : item
    ));
  }, []);

  const setItemTier = useCallback((productId: string, tier: 1 | 2 | 3) => {
    setItems(prev => prev.map(item => {
      if (item.product.id !== productId || isFinancialService(item.product)) return item;
      const base = item.basePrice ?? item.product.price;
      const price = tier === 1 ? base : tier === 2 ? item.product.price2 : item.product.price3;
      if (!price || price <= 0) return item;
      return { ...item, tier, basePrice: base, discount: 0, product: { ...item.product, price } };
    }));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setGlobalDiscount(0);
  }, []);

  const loadCart = useCallback((newItems: CartItem[], discount: number = 0) => {
    setItems(newItems);
    setGlobalDiscount(discount);
  }, []);

  const { subtotal, itemsDiscount, taxableAmount, tax, total, itemCount, taxBreakdown } = useMemo(() => {
    const subtotal = items.reduce((sum, item) =>
      sum + (item.product.price * item.quantity), 0
    );

    const itemsDiscount = items.reduce((sum, item) => sum + item.discount, 0);

    const preDiscountSubtotal = subtotal - itemsDiscount;
    const safeGlobal = Math.min(Math.max(globalDiscount, 0), preDiscountSubtotal);
    const ratio = preDiscountSubtotal > 0 ? safeGlobal / preDiscountSubtotal : 0;
    const taxableAmount = Math.max(0, preDiscountSubtotal - safeGlobal);

    // Per-item VAT following Tunisian fiscal law
    const breakdown: Record<string, { base: number; tax: number }> = {};
    let taxTotal = 0;
    for (const it of items) {
      const rate = taxEnabled ? (it.product.taxRate ?? defaultTaxRate) : 0;
      const lineHT = (it.product.price * it.quantity) - it.discount;
      const base = Math.max(0, lineHT * (1 - ratio));
      const t = base * rate;
      taxTotal += t;
      const key = rate.toFixed(2);
      if (!breakdown[key]) breakdown[key] = { base: 0, tax: 0 };
      breakdown[key].base += base;
      breakdown[key].tax += t;
    }
    const tax = taxTotal;
    const total = taxableAmount + tax;
    const itemCount = items.reduce((sum, item) => addQuantity(sum, item.quantity), 0);

    return { subtotal, itemsDiscount, taxableAmount, tax, total, itemCount, taxBreakdown: breakdown };
  }, [items, globalDiscount, defaultTaxRate, taxEnabled]);

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    updateItemDiscount,
    setItemTier,
    clearCart,
    loadCart,
    globalDiscount,
    setGlobalDiscount,
    subtotal,
    itemsDiscount,
    taxableAmount,
    tax,
    total,
    itemCount,
    taxBreakdown,
  };
}
