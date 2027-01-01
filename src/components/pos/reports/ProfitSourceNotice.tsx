import { useLanguage } from '@/contexts/LanguageContext';
import type { useProfitView } from '@/hooks/useProfitView';

export function ProfitSourceNotice({ source }: { source: ReturnType<typeof useProfitView> }) {
  const { language } = useLanguage();
  const ar = language === 'ar';
  return <p role="status" className="text-xs text-muted-foreground" data-testid="profit-source">
    {source.estimated ? (ar ? 'تقدير محلي غير مؤكد' : 'Estimation locale non confirmée') : source.loading ? (ar ? 'جارٍ تحديث الربح من المنظر' : 'Actualisation du bénéfice') : (ar ? 'المصدر: v_profit_by_day — ربح السلع + عمولة الخدمات − المصاريف' : 'Source : v_profit_by_day — marge des biens + commissions − dépenses')}
    {!source.ready && (ar ? ' — لا يتوفر رقم ربح مؤكد' : ' — aucun bénéfice confirmé disponible')}
    {!!source.updatedAt && ` · ${ar ? 'آخر مزامنة' : 'Dernière synchronisation'}: ${new Date(source.updatedAt).toLocaleString(ar ? 'ar-TN' : 'fr-TN')}`}
    {source.totals.missingCost > 0 && (ar ? ` · ${source.totals.missingCost} سطر بلا تكلفة مجمّدة` : ` · ${source.totals.missingCost} ligne(s) sans coût figé`)}
  </p>;
}