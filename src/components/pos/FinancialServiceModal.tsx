import { useState } from 'react';
import { Banknote, Check } from 'lucide-react';
import type { Product } from '@/types/pos';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { addQuantity, parseQuantity } from '@/lib/quantity';

interface Props { product: Product; onClose: () => void; onConfirm: (principal: number, commission: number) => void; }
export function FinancialServiceModal({ product, onClose, onConfirm }: Props) {
  const { t, language, dir } = useLanguage();
  const [principalDraft, setPrincipalDraft] = useState('');
  const [commissionDraft, setCommissionDraft] = useState('0.000');
  const principal = parseQuantity(principalDraft);
  const commission = parseQuantity(commissionDraft);
  const valid = Number.isFinite(principal) && principal > 0 && Number.isFinite(commission) && commission >= 0;
  const total = valid ? addQuantity(principal, commission) : 0;
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="max-w-md" dir={dir}>
      <DialogHeader><DialogTitle className="flex items-center gap-2"><Banknote className="h-5 w-5 text-primary" />{t('financialService.title')}</DialogTitle></DialogHeader>
      <p className="font-bold break-words">{language === 'ar' ? product.nameAr || product.name : product.name || product.nameAr}</p>
      <form className="space-y-5" onSubmit={event => { event.preventDefault(); if (valid) onConfirm(principal, commission); }}>
        <div className="space-y-2"><Label htmlFor="service-principal">{t('financialService.principal')} (TND)</Label>
          <Input autoFocus id="service-principal" inputMode="decimal" dir="ltr" placeholder="50.000" value={principalDraft}
            onChange={e => setPrincipalDraft(e.target.value)} onBlur={() => { if (Number.isFinite(principal)) setPrincipalDraft(principal.toFixed(3)); }} />
        </div>
        <div className="space-y-2"><Label htmlFor="service-commission">{t('financialService.commission')} (TND)</Label>
          <Input id="service-commission" inputMode="decimal" dir="ltr" value={commissionDraft}
            onChange={e => setCommissionDraft(e.target.value)} onBlur={() => { if (Number.isFinite(commission)) setCommissionDraft(commission.toFixed(3)); }} />
          <div className="grid grid-cols-4 gap-2" dir="ltr">{[0.5, 1, 1.5, 2].map(value => <Button type="button" key={value} variant={commission === value ? 'default' : 'outline'} size="sm" onClick={() => setCommissionDraft(value.toFixed(3))}>{value.toFixed(3)}</Button>)}</div>
        </div>
        <div className="border-t border-border pt-4 flex flex-wrap justify-between gap-2 font-bold"><span>{t('financialService.total')}</span><span className="text-success" dir="ltr">{total.toFixed(3)} TND</span></div>
        <Button className="w-full" type="submit" disabled={!valid}><Check className="h-4 w-4 me-2" />{t('financialService.confirm')}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
