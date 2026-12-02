import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Sale } from '@/types/pos';
import { ShoppingCart, DollarSign, Receipt, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { CancelSaleDialog } from '@/components/pos/CancelSaleDialog';
import { RefundReceiptDialog } from '@/components/pos/RefundReceiptDialog';
import { completedSales } from '@/lib/saleStatus';

interface SalesReportProps {
  sales: Sale[];
  dateFrom: Date;
  dateTo: Date;
  onCancelSale?: (id: string, reason: string) => Promise<boolean>;
}

export function SalesReport({ sales, dateFrom, dateTo, onCancelSale }: SalesReportProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [canCancel, setCanCancel] = useState(false);
  const [selected, setSelected] = useState<Sale | null>(null);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);
  useEffect(() => {
    let live = true;
    setCanCancel(false);
    if (user) void Promise.all(['admin', 'manager'].map(role =>
      supabase.rpc('has_role', { _user_id: user.id, _role: role as 'admin' | 'manager' })
    )).then(results => { if (live) setCanCancel(results.some(r => !r.error && r.data === true)); });
    return () => { live = false; };
  }, [user]);
  const filteredSales = useMemo(() => {
    return sales.filter(sale => {
      const saleDate = new Date(sale.createdAt);
      saleDate.setHours(0, 0, 0, 0);
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      return saleDate >= from && saleDate <= to;
    });
  }, [sales, dateFrom, dateTo]);

  const stats = useMemo(() => {
    const activeSales = completedSales(filteredSales);
    const totalSales = activeSales.reduce((sum, s) => sum + s.total, 0);
    const totalTax = activeSales.reduce((sum, s) => sum + s.tax, 0);
    const totalDiscount = activeSales.reduce((sum, s) => sum + s.discount, 0);
    const cashSales = activeSales.filter(s => s.paymentMethod === 'cash').reduce((sum, s) => sum + s.total, 0);
    const creditSales = activeSales.filter(s => s.paymentMethod === 'credit').reduce((sum, s) => sum + s.total, 0);
    
    return {
      totalSales,
      totalTax,
      totalDiscount,
      cashSales,
      creditSales,
      count: activeSales.length
    };
  }, [filteredSales]);

  return (
    <div className="space-y-4">
      {selected && onCancelSale && <CancelSaleDialog sale={selected} onClose={() => setSelected(null)} onCancel={onCancelSale} />}
      {receiptSale && <RefundReceiptDialog sale={receiptSale} onClose={() => setReceiptSale(null)} />}
      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('reports.totalRevenue')}</p>
                <p className="text-xl font-bold text-primary">{stats.totalSales.toFixed(3)} TND</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-success/10 to-success/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-success/20 rounded-lg">
                <Receipt className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('reports.salesCount')}</p>
                <p className="text-xl font-bold text-success">{stats.count}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <ShoppingCart className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('common.cash')}</p>
                <p className="text-xl font-bold text-primary">{stats.cashSales.toFixed(3)} TND</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-warning/10 to-warning/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning/20 rounded-lg">
                <TrendingUp className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('common.credit')}</p>
                <p className="text-xl font-bold text-warning">{stats.creditSales.toFixed(3)} TND</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tax & Discount Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">{t('common.tax')}</p>
              <p className="font-bold">{stats.totalTax.toFixed(3)} TND</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('common.discount')}</p>
              <p className="font-bold text-destructive">{stats.totalDiscount.toFixed(3)} TND</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">{t('common.invoice')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[300px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">{t('cancelSale.invoice')}</TableHead>
                  <TableHead className="text-right">{t('common.date')}</TableHead>
                  <TableHead className="text-right">{t('common.amount')}</TableHead>
                  <TableHead className="text-right">{t('common.tax')}</TableHead>
                  <TableHead className="text-right">{t('common.type')}</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      {t('common.noData')}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell>#{sale.invoiceNumber ?? sale.id.slice(0, 8)}{sale.status === 'cancelled' && <Badge variant="destructive" className="block w-fit mt-1">{t('cancelSale.badge')}</Badge>}</TableCell>
                      <TableCell>{format(new Date(sale.createdAt), 'yyyy/MM/dd HH:mm')}</TableCell>
                      <TableCell className={sale.status === 'cancelled' ? "font-medium line-through text-muted-foreground" : "font-medium"}>{sale.total.toFixed(3)} TND</TableCell>
                      <TableCell>{sale.tax.toFixed(3)} TND</TableCell>
                      <TableCell>
                        <Badge variant={sale.paymentMethod === 'cash' ? 'default' : 'secondary'}>
                          {sale.paymentMethod === 'cash' ? t('common.cash') : t('common.credit')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {sale.status === 'cancelled' ? <Button variant="outline" size="sm" onClick={() => setReceiptSale(sale)}>{t('cancelSale.printVoid')}</Button>
                          : canCancel && onCancelSale && <Button variant="destructive" size="sm" disabled={sale.pendingSync} onClick={() => setSelected(sale)}>{t('cancelSale.button')}</Button>}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
