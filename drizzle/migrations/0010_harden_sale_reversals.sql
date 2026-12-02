ALTER TABLE public.sales ADD COLUMN cash_credited numeric(12,3);
UPDATE public.sales s SET cash_credited = COALESCE((SELECT SUM(c.amount) FROM public.cash_box_transactions c WHERE c.user_id=s.user_id AND c.type='add' AND c.category='sales' AND c.created_at=s.created_at AND c.description='مبيعات - فاتورة ' || s.invoice_number),0) WHERE s.cash_credited IS NULL;
UPDATE public.sales SET points_earned=0, points_redeemed=0 WHERE customer_id IS NULL AND points_earned IS NULL;
WITH recovered AS (
 SELECT s.id, SUM(p.points) FILTER (WHERE p.type='earn') AS earned,
 -COALESCE(SUM(p.points) FILTER (WHERE p.type='redeem'),0) AS redeemed
 FROM public.sales s JOIN public.points_transactions p ON p.user_id=s.user_id AND p.customer_id=s.customer_id AND p.created_at=s.created_at
 WHERE s.points_earned IS NULL AND p.description IN ('كسب نقاط - فاتورة','استبدال نقاط - فاتورة')
 AND (SELECT count(*) FROM public.sales other WHERE other.customer_id=s.customer_id AND other.user_id=s.user_id AND other.created_at=s.created_at)=1
 GROUP BY s.id HAVING count(*) FILTER (WHERE p.type='earn')=1 AND count(*) FILTER (WHERE p.type='redeem')<=1
)
UPDATE public.sales s SET points_earned=r.earned, points_redeemed=r.redeemed FROM recovered r WHERE r.id=s.id;
DO $$
DECLARE d text; n text;
BEGIN
 SELECT pg_get_functiondef('public.process_sale(jsonb,numeric,numeric,numeric,numeric,text,uuid,integer,boolean,integer)'::regprocedure) INTO d;
 n:=replace(d,'UPDATE public.sales SET points_earned = v_points_earned,','UPDATE public.sales SET cash_credited = CASE WHEN p_payment_method = ''cash'' AND p_auto_add_to_cashbox THEN v_calc_total ELSE 0 END, points_earned = v_points_earned,');
 IF n=d THEN RAISE EXCEPTION 'Sale snapshot patch failed'; END IF;
 EXECUTE n;
 SELECT pg_get_functiondef('public.cancel_sale(uuid,text)'::regprocedure) INTO d;
 n:=replace(d, E'  FOR v_item IN SELECT', E'  IF v_sale.customer_id IS NOT NULL THEN\n    PERFORM 1 FROM public.customers WHERE id=v_sale.customer_id AND user_id=v_user FOR UPDATE;\n    IF NOT FOUND THEN RAISE EXCEPTION ''Customer not found or access denied''; END IF;\n    IF v_sale.points_earned IS NULL OR v_sale.points_redeemed IS NULL THEN RAISE EXCEPTION ''LEGACY_POINTS_UNKNOWN''; END IF;\n    IF (SELECT points FROM public.customers WHERE id=v_sale.customer_id) + v_sale.points_redeemed < v_sale.points_earned THEN RAISE EXCEPTION ''POINTS_ALREADY_SPENT''; END IF;\n    IF v_sale.payment_method=''credit'' AND (SELECT credit_balance FROM public.customers WHERE id=v_sale.customer_id) < v_sale.total THEN RAISE EXCEPTION ''CREDIT_ALREADY_PAID''; END IF;\n  END IF;\n\n  FOR v_item IN SELECT');
 n:=replace(n, E'IF v_sale.payment_method = ''cash'' AND v_sale.total > 0 AND EXISTS (\n    SELECT 1 FROM public.cash_box_transactions\n    WHERE user_id = v_user AND type = ''add'' AND category = ''sales''\n      AND description = ''مبيعات - فاتورة '' || v_sale.invoice_number) THEN\n    v_cash_refund := v_sale.total;', E'IF v_sale.payment_method = ''cash'' AND COALESCE(v_sale.cash_credited,0) > 0 THEN\n    v_cash_refund := v_sale.cash_credited;');
 n:=replace(n,'GREATEST(credit_balance - v_sale.total, 0)','credit_balance - v_sale.total');
 n:=replace(n,'COALESCE(v_sale.points_earned, FLOOR(v_sale.total * GREATEST(COALESCE(v_ppd,1),1))::integer)','v_sale.points_earned');
 n:=replace(n,'GREATEST(points - v_earned, 0)','points - v_earned');
 -- Restore redeemed points first, then remove the original earned points, without clamping.
 n:=replace(n, E'    IF v_earned > 0 THEN\n      UPDATE public.customers', E'    UPDATE public.customers SET points=points+v_redeemed WHERE id=v_sale.customer_id AND user_id=v_user;\n    IF v_earned > 0 THEN\n      UPDATE public.customers');
 n:=replace(n, 'UPDATE public.customers SET points = points + v_redeemed, updated_at = now()', 'UPDATE public.customers SET updated_at = now()');
 n:=replace(n,'  UPDATE public.sales SET status = ''cancelled''', E'  PERFORM set_config(''pos.cancel_sale_id'', p_sale_id::text, true);\n  UPDATE public.sales SET status = ''cancelled''');
 IF n=d OR position('LEGACY_POINTS_UNKNOWN' in n)=0 OR position('v_cash_refund := v_sale.cash_credited' in n)=0 THEN RAISE EXCEPTION 'Reversal patch failed'; END IF;
 EXECUTE n;
END $$;
CREATE OR REPLACE FUNCTION public.guard_sale_cancellation() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  IF NEW.status<>'completed' OR NEW.cancelled_at IS NOT NULL OR NEW.cancelled_by IS NOT NULL OR NEW.cancellation_reason IS NOT NULL THEN RAISE EXCEPTION 'Use cancel_sale'; END IF;
 ELSE
  IF (NEW.status,NEW.cancelled_at,NEW.cancelled_by,NEW.cancellation_reason) IS DISTINCT FROM (OLD.status,OLD.cancelled_at,OLD.cancelled_by,OLD.cancellation_reason) THEN
   IF OLD.status='cancelled' OR NEW.status<>'cancelled' OR current_setting('pos.cancel_sale_id',true) IS DISTINCT FROM NEW.id::text OR NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'manager')) THEN RAISE EXCEPTION 'Use cancel_sale'; END IF;
  END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_sale_cancellation BEFORE INSERT OR UPDATE ON public.sales FOR EACH ROW EXECUTE FUNCTION public.guard_sale_cancellation();