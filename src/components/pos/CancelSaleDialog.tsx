import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { Sale } from '@/types/pos';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatQuantity } from '@/lib/quantity';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from '@/components/ui/alert-dialog';

interface Props {
  sale: Sale;
  onClose: () => void;
  onCancel: (id: string, reason: string) => Promise<boolean>;
}

export function CancelSaleDialog({ sale, onClose, onCancel }: Props) {
  const { t, dir } = useLanguage();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (busy || !reason.trim()) return;
    setBusy(true);
    try {
      if (await onCancel(sale.id, reason.trim())) onClose();
    } finally { setBusy(false); }
  };
  return <AlertDialog open onOpenChange={open => { if (!open && !busy) onClose(); }}>
    <AlertDialogContent dir={dir} className="max-h-[90dvh] overflow-y-auto">
      <AlertDialogHeader>
        <AlertDialogTitle>{t('cancelSale.title')} #{sale.invoiceNumber ?? sale.id.slice(0, 8)}</AlertDialogTitle>
        <AlertDialogDescription>{t('cancelSale.warning')}</AlertDialogDescription>
      </AlertDialogHeader>
      <div className="space-y-3">
        <p className="font-bold text-lg" dir="ltr">{sale.total.toFixed(3)} TND</p>
        <ul className="max-h-32 overflow-y-auto text-sm divide-y divide-border">
          {sale.items.map((item, i) => <li key={i} className="py-1 flex justify-between gap-2">
            <span className="break-words">{item.product.nameAr || item.product.name}</span>
            <span className="shrink-0">{formatQuantity(item.quantity)} {item.product.unit}</span>
          </li>)}
        </ul>
        <Label htmlFor="cancellation-reason">{t('cancelSale.reason')}</Label>
        <Select onValueChange={setReason} disabled={busy}>
          <SelectTrigger aria-label={t('cancelSale.reason')}><SelectValue placeholder={t('cancelSale.reason')} /></SelectTrigger>
          <SelectContent>
            {['reasonWrongItems', 'reasonReturn', 'reasonImmediate'].map(key =>
              <SelectItem key={key} value={t(`cancelSale.${key}`)}>{t(`cancelSale.${key}`)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Textarea id="cancellation-reason" value={reason} onChange={e => setReason(e.target.value)}
          maxLength={500} disabled={busy} placeholder={t('cancelSale.reasonPlaceholder')} />
      </div>
      <AlertDialogFooter>
        <Button variant="outline" onClick={onClose} disabled={busy}>{t('common.cancel')}</Button>
        <Button variant="destructive" onClick={submit} disabled={busy || !reason.trim()}>
          {busy && <Loader2 className="h-4 w-4 animate-spin me-2" />}{t('cancelSale.confirm')}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}