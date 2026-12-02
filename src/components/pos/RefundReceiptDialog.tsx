import { useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import { toast } from 'sonner';
import type { Sale } from '@/types/pos';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/hooks/useSettings';
import { formatQuantity } from '@/lib/quantity';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function RefundReceiptDialog({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const { language, t, dir } = useLanguage();
  const { settings } = useSettings();
  const [width, setWidth] = useState<'58mm' | '80mm'>(settings.printerWidth);
  const receipt = useRef<HTMLDivElement>(null);
  const print = () => {
    if (!receipt.current) return;
    const popup = window.open('', '_blank', 'width=420,height=700');
    if (!popup) { toast.error(t('cancelSale.popupBlocked')); return; }
    const doc = popup.document;
    doc.title = t('cancelSale.voidReceipt');
    doc.documentElement.lang = language;
    doc.documentElement.dir = dir;
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach(node => doc.head.appendChild(node.cloneNode(true)));
    const printStyle = doc.createElement('style');
    printStyle.textContent = `@page { size: ${width} auto; margin: 0; } body { margin: 0; } .refund-receipt { width: ${width}; padding: 3mm; box-sizing: border-box; }`;
    doc.head.appendChild(printStyle);
    doc.body.appendChild(receipt.current.cloneNode(true));
    const ready = [...doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map(link => new Promise<void>(resolve => {
      link.onload = () => resolve(); link.onerror = () => resolve();
      setTimeout(resolve, 3000);
    }));
    void Promise.all(ready).then(async () => {
      await doc.fonts.ready;
      popup.focus();
      popup.onafterprint = () => popup.close();
      popup.print();
    });
  };
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent dir={dir} className="max-w-sm max-h-[90dvh] overflow-y-auto">
      <DialogHeader><DialogTitle>{t('cancelSale.voidReceipt')}</DialogTitle></DialogHeader>
      <div className="flex gap-2 items-center">
        <Select value={width} onValueChange={v => { if (v === '58mm' || v === '80mm') setWidth(v); }}>
          <SelectTrigger className="w-28" aria-label={t('cancelSale.paperWidth')}><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="58mm">58mm</SelectItem><SelectItem value="80mm">80mm</SelectItem></SelectContent>
        </Select>
        <Button onClick={print} className="gap-2"><Printer className="h-4 w-4" />{t('receipt.print')}</Button>
      </div>
      <div ref={receipt} dir={dir} className="refund-receipt bg-card text-card-foreground p-3 space-y-3 text-xs break-words">
        <header className="text-center border-b border-border pb-3 space-y-1">
          <h2 className="font-bold text-base">{language === 'fr' ? settings.kioskNameFr : settings.kioskName}</h2>
          <p>{settings.storePhone}</p>
          <h3 className="font-bold">{t('cancelSale.voidReceipt')}</h3>
        </header>
        <p>{t('cancelSale.originalInvoice')}: #{sale.invoiceNumber ?? sale.id.slice(0, 8)}</p>
        <p>{t('cancelSale.cancelledAt')}: {sale.cancelledAt?.toLocaleString(language === 'fr' ? 'fr-TN' : 'ar-TN')}</p>
        <p>{t('cancelSale.reason')}: {sale.cancellationReason}</p>
        <div className="divide-y divide-border">
          {sale.items.map((item, i) => <div key={i} className="py-2">
            <p className="font-medium">{item.product.nameAr || item.product.name}</p>
            <p className="flex justify-between gap-2"><span>{formatQuantity(item.quantity)} {item.product.unit}</span>
              <span dir="ltr">{(item.product.price * item.quantity - (item.discount || 0)).toFixed(3)} TND</span></p>
          </div>)}
        </div>
        <p className="border-t border-border pt-2 flex justify-between gap-2 font-bold">
          <span>{t('common.amount')}</span><span dir="ltr">{sale.total.toFixed(3)} TND</span>
        </p>
        <p className="text-center font-bold">{t('cancelSale.badge')}</p>
      </div>
    </DialogContent>
  </Dialog>;
}