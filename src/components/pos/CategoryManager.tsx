import { useState } from 'react';
import { Plus, Pencil, Trash2, Tags, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { useCategories } from '@/contexts/CategoriesContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { categoryName, validateCategory, type ManagedCategory, type CategoryDraft, type CategoryKind } from '@/lib/categories';
import { toast } from 'sonner';

interface Props { productCounts?: Record<string, number>; expenseCounts?: Record<string, number> }
const icons = ['📦', '🥛', '🥤', '🚬', '📚', '🛢️', '📱', '🍞', '🍬', '🥫', '⚡', '🏠', '👷', '🔧', '🚗', '📋'];
export function CategoryManager({ productCounts = {}, expenseCounts = {} }: Props) {
  const store = useCategories();
  const { language, dir } = useLanguage();
  const L = (a: string, f: string) => language === 'ar' ? a : f;
  const [kind, setKind] = useState<CategoryKind>('product');
  const [editor, setEditor] = useState<{ existing?: ManagedCategory; draft: CategoryDraft } | null>(null);
  const [deleting, setDeleting] = useState<ManagedCategory | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const list = store[kind];
  const counts = kind === 'product' ? productCounts : expenseCounts;
  const messageFor = (err: unknown) => {
    const code = (err as { code?: string })?.code;
    if (code === '23503') return L('لا يمكن حذف فئة مرتبطة بمنتجات أو مصاريف؛ غيّر فئة المنتجات أو عطّل الفئة.', 'Catégorie utilisée : réaffectez les produits ou désactivez la catégorie.');
    if (code === '23505') return L('اسم الفئة موجود بالفعل.', 'Ce nom de catégorie existe déjà.');
    if (!navigator.onLine) return L('إدارة الفئات تتطلب اتصالاً بالإنترنت.', 'La gestion des catégories nécessite une connexion.');
    return L('تعذر حفظ التغيير. حاول مجدداً.', 'Impossible d’enregistrer. Réessayez.');
  };
  const openEditor = (existing?: ManagedCategory) => {
    setError('');
    setEditor({ existing, draft: existing ? { name_ar: existing.name_ar, name_fr: existing.name_fr, icon: existing.icon, sort_order: existing.sort_order, is_active: existing.is_active } : { name_ar: '', name_fr: '', icon: kind === 'product' ? '📦' : '📋', sort_order: Math.max(0, ...list.map(c => c.sort_order)) + 1, is_active: true } });
  };
  const update = (patch: Partial<CategoryDraft>) => setEditor(prev => prev ? { ...prev, draft: { ...prev.draft, ...patch } } : null);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor || busy) return;
    setBusy(true); setError('');
    try { await store.save(kind, editor.draft, editor.existing); setEditor(null); toast.success(L('تم حفظ الفئة', 'Catégorie enregistrée')); }
    catch (err) { setError(messageFor(err)); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    if (!deleting || busy) return;
    setBusy(true); setError('');
    try { await store.remove(kind, deleting); setDeleting(null); toast.success(L('تم حذف الفئة', 'Catégorie supprimée')); }
    catch (err) { setError(messageFor(err)); }
    finally { setBusy(false); }
  };
  return <section className="border-y border-border py-5 space-y-4" dir={dir} aria-label={L('إدارة الفئات والتصنيفات', 'Gestion des catégories')}>
    <h2 className="text-lg font-bold flex items-center gap-2"><Tags className="h-5 w-5 text-primary" />{L('إدارة الفئات والتصنيفات', 'Gestion des catégories')}</h2>
    <Tabs value={kind} onValueChange={v => setKind(v as CategoryKind)} dir={dir}>
      <TabsList className="w-full grid grid-cols-2 h-auto">
        <TabsTrigger value="product" className="whitespace-normal">{L('فئات المنتجات', 'Produits')}</TabsTrigger>
        <TabsTrigger value="expense" className="whitespace-normal">{L('فئات المصاريف', 'Dépenses')}</TabsTrigger>
      </TabsList>
    </Tabs>
    {store.failed && <div className="flex items-center gap-2 text-destructive text-sm">{L('تعذر تحميل الفئات', 'Chargement impossible')}<Button variant="ghost" size="icon" title={L('إعادة المحاولة', 'Réessayer')} onClick={() => void store.refresh()}><RefreshCw className="h-4 w-4" /></Button></div>}
    {store.canManage && <Button onClick={() => openEditor()} disabled={store.loading || store.failed} className="gap-2"><Plus className="h-4 w-4" />{L('إضافة فئة', 'Ajouter une catégorie')}</Button>}
    {store.loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : list.length === 0 ? <p className="text-sm text-muted-foreground">{L('لا توجد فئات', 'Aucune catégorie')}</p> : <div className="divide-y divide-border">
      {list.map(c => <div key={c.id} className="flex items-center gap-2 py-3">
        <span className="text-xl shrink-0" aria-hidden>{c.icon}</span>
        <div className="flex-1 min-w-0"><p className="font-medium break-words">{categoryName(c, language)}</p><p className="text-xs text-muted-foreground">{counts[c.key] ?? 0} {kind === 'product' ? L('منتج', 'produit(s)') : L('مصروف', 'dépense(s)')}</p></div>
        {!c.is_active && <Badge variant="secondary" className="shrink-0">{L('غير نشطة', 'Inactive')}</Badge>}
        {store.canManage && <div className="flex shrink-0"><Button variant="ghost" size="icon" title={L('تعديل الفئة', 'Modifier')} aria-label={`${L('تعديل', 'Modifier')} ${categoryName(c, language)}`} onClick={() => openEditor(c)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="text-destructive" title={L('حذف الفئة', 'Supprimer')} aria-label={`${L('حذف', 'Supprimer')} ${categoryName(c, language)}`} onClick={() => { setError(''); setDeleting(c); }}><Trash2 className="h-4 w-4" /></Button></div>}
      </div>)}
    </div>}
    <Dialog open={!!editor} onOpenChange={open => { if (!open && !busy) setEditor(null); }}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto" dir={dir}>
        <DialogHeader><DialogTitle>{editor?.existing ? L('تعديل الفئة', 'Modifier la catégorie') : L('إضافة فئة', 'Ajouter une catégorie')}</DialogTitle></DialogHeader>
        {editor && <form onSubmit={save} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="category-ar">{L('الاسم بالعربية', 'Nom en arabe')}</Label><Input id="category-ar" dir="rtl" required maxLength={100} value={editor.draft.name_ar} onChange={e => update({ name_ar: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="category-fr">{L('الاسم بالفرنسية', 'Nom en français')}</Label><Input id="category-fr" dir="ltr" required maxLength={100} value={editor.draft.name_fr} onChange={e => update({ name_fr: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="category-icon">{L('الأيقونة', 'Icône')}</Label><div className="grid grid-cols-8 gap-1">{icons.map(icon => <Button key={icon} type="button" size="icon" variant={editor.draft.icon === icon ? 'secondary' : 'ghost'} className="w-full h-8" aria-label={icon} onClick={() => update({ icon })}>{icon}</Button>)}</div><Input id="category-icon" maxLength={16} required value={editor.draft.icon} onChange={e => update({ icon: e.target.value })} /></div>
          <div className="flex items-center justify-between gap-4"><Label htmlFor="category-order">{L('ترتيب العرض', 'Ordre')}</Label><Input id="category-order" className="w-24" type="number" step="1" required value={editor.draft.sort_order} onChange={e => update({ sort_order: Number(e.target.value) })} /></div>
          <div className="flex items-center justify-between"><Label htmlFor="category-active">{L('فئة نشطة', 'Catégorie active')}</Label><Switch id="category-active" checked={editor.draft.is_active} onCheckedChange={is_active => update({ is_active })} /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => setEditor(null)}>{L('رجوع', 'Retour')}</Button><Button type="submit" disabled={busy || !validateCategory(editor.draft)}>{busy && <Loader2 className="h-4 w-4 animate-spin me-2" />}{L('حفظ', 'Enregistrer')}</Button></DialogFooter>
        </form>}
      </DialogContent>
    </Dialog>
    <AlertDialog open={!!deleting} onOpenChange={open => { if (!open && !busy) setDeleting(null); }}>
      <AlertDialogContent dir={dir}><AlertDialogHeader><AlertDialogTitle>{L('حذف الفئة؟', 'Supprimer la catégorie ?')}</AlertDialogTitle><AlertDialogDescription>{deleting && categoryName(deleting, language)} — {L('لن تتمكن من استرجاعها. الفئات المستخدمة لا يمكن حذفها.', 'Action irréversible. Les catégories utilisées ne peuvent pas être supprimées.')}</AlertDialogDescription></AlertDialogHeader>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<AlertDialogFooter><AlertDialogCancel disabled={busy}>{L('رجوع', 'Retour')}</AlertDialogCancel><Button variant="destructive" disabled={busy} onClick={() => void remove()}>{busy && <Loader2 className="h-4 w-4 animate-spin me-2" />}{L('تأكيد الحذف', 'Confirmer la suppression')}</Button></AlertDialogFooter></AlertDialogContent>
    </AlertDialog>
  </section>;
}
