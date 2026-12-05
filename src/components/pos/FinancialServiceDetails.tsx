import type { CartItem } from '@/types/pos';
import { serviceAmounts } from '@/lib/financialService';
import { useT } from '@/contexts/LanguageContext';

export function FinancialServiceDetails({ item }: { item: CartItem }) {
  const t = useT();
  const { serviceAmount, commissionAmount } = serviceAmounts(item);
  if (serviceAmount == null || commissionAmount == null) return null;
  return <div className="text-xs font-normal space-y-1 mt-1 break-words">
    <p>{t('financialService.principal')}: <span dir="ltr">{serviceAmount.toFixed(3)} TND</span></p>
    <p>{t('financialService.commission')}: <span dir="ltr">{commissionAmount.toFixed(3)} TND</span></p>
    <p>{t('financialService.total')}: <span dir="ltr">{item.product.price.toFixed(3)} TND</span></p>
  </div>;
}
