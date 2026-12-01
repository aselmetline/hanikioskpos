ALTER TABLE public.sales
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'completed',
  ADD COLUMN IF NOT EXISTS cancellation_reason text,
  ADD COLUMN IF NOT EXISTS cancelled_at timestamptz,
  ADD COLUMN IF NOT EXISTS cancelled_by uuid,
  ADD COLUMN IF NOT EXISTS points_earned integer,
  ADD COLUMN IF NOT EXISTS points_redeemed integer;

-- Record earned/redeemed points on each new sale (patch process_sale in place).
DO $$
DECLARE v_def text; v_new text;
BEGIN
  SELECT pg_get_functiondef('public.process_sale(jsonb,numeric,numeric,numeric,numeric,text,uuid,integer,boolean,integer)'::regprocedure) INTO v_def;
  v_new := replace(v_def, E'  RETURN jsonb_build_object(\n    ''sale_id'', v_sale_id,',
    E'  UPDATE public.sales SET points_earned = v_points_earned, points_redeemed = CASE WHEN p_customer_id IS NOT NULL THEN p_points_to_redeem ELSE 0 END WHERE id = v_sale_id;\n\n  RETURN jsonb_build_object(\n    ''sale_id'', v_sale_id,');
  IF v_new = v_def THEN RAISE EXCEPTION 'process_sale patch did not apply'; END IF;
  EXECUTE v_new;
END $$;

CREATE OR REPLACE FUNCTION public.cancel_sale(p_sale_id uuid, p_reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_sale RECORD;
  v_item RECORD;
  v_ppd integer;
  v_earned integer;
  v_redeemed integer;
  v_cash_refund numeric := 0;
  v_reason text := LEFT(NULLIF(TRIM(COALESCE(p_reason,'')), ''), 500);
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF NOT (public.has_role(v_user,'admin') OR public.has_role(v_user,'manager')) THEN
    RAISE EXCEPTION 'Insufficient permissions';
  END IF;
  IF v_reason IS NULL THEN RAISE EXCEPTION 'Cancellation reason is required'; END IF;

  SELECT * INTO v_sale FROM public.sales WHERE id = p_sale_id AND user_id = v_user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sale not found or access denied'; END IF;
  IF v_sale.status = 'cancelled' THEN RAISE EXCEPTION 'SALE_ALREADY_CANCELLED'; END IF;

  FOR v_item IN SELECT * FROM public.sale_items WHERE sale_id = p_sale_id AND product_id IS NOT NULL LOOP
    IF v_item.is_sub_unit THEN
      UPDATE public.products SET loose_stock = COALESCE(loose_stock,0) + COALESCE(v_item.quantity_decimal, v_item.quantity), updated_at = now()
      WHERE id = v_item.product_id AND user_id = v_user;
    ELSE
      UPDATE public.products SET stock_decimal = stock_decimal + COALESCE(v_item.quantity_decimal, v_item.quantity), updated_at = now()
      WHERE id = v_item.product_id AND user_id = v_user;
    END IF;
  END LOOP;

  IF v_sale.payment_method = 'cash' AND v_sale.total > 0 AND EXISTS (
    SELECT 1 FROM public.cash_box_transactions
    WHERE user_id = v_user AND type = 'add' AND category = 'sales'
      AND description = 'مبيعات - فاتورة ' || v_sale.invoice_number) THEN
    v_cash_refund := v_sale.total;
    INSERT INTO public.cash_box_transactions (user_id, type, amount, category, description)
    VALUES (v_user, 'deduct', v_cash_refund, 'refund', 'إلغاء فاتورة ' || COALESCE(v_sale.invoice_number::text,'') || ' - ' || v_reason);
  END IF;

  IF v_sale.customer_id IS NOT NULL THEN
    IF v_sale.payment_method = 'credit' THEN
      UPDATE public.customers SET credit_balance = GREATEST(credit_balance - v_sale.total, 0), updated_at = now()
      WHERE id = v_sale.customer_id AND user_id = v_user;
    END IF;
    SELECT COALESCE(points_per_dinar,1) INTO v_ppd FROM public.user_settings WHERE user_id = v_user;
    v_earned := COALESCE(v_sale.points_earned, FLOOR(v_sale.total * GREATEST(COALESCE(v_ppd,1),1))::integer);
    v_redeemed := COALESCE(v_sale.points_redeemed, 0);
    IF v_earned > 0 THEN
      UPDATE public.customers SET points = GREATEST(points - v_earned, 0), updated_at = now()
      WHERE id = v_sale.customer_id AND user_id = v_user;
      INSERT INTO public.points_transactions (customer_id, user_id, type, points, description)
      VALUES (v_sale.customer_id, v_user, 'cancel', -v_earned, 'سحب نقاط - إلغاء فاتورة ' || COALESCE(v_sale.invoice_number::text,''));
    END IF;
    IF v_redeemed > 0 THEN
      UPDATE public.customers SET points = points + v_redeemed, updated_at = now()
      WHERE id = v_sale.customer_id AND user_id = v_user;
      INSERT INTO public.points_transactions (customer_id, user_id, type, points, description)
      VALUES (v_sale.customer_id, v_user, 'refund', v_redeemed, 'إرجاع نقاط مستبدلة - إلغاء فاتورة ' || COALESCE(v_sale.invoice_number::text,''));
    END IF;
  END IF;

  UPDATE public.sales SET status = 'cancelled', cancellation_reason = v_reason, cancelled_at = now(), cancelled_by = v_user
  WHERE id = p_sale_id;

  RETURN jsonb_build_object('success', true, 'cash_refund', v_cash_refund, 'points_removed', COALESCE(v_earned,0), 'points_restored', COALESCE(v_redeemed,0));
END; $function$;

REVOKE EXECUTE ON FUNCTION public.cancel_sale(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.cancel_sale(uuid, text) TO authenticated, service_role;

-- VAT report excludes cancelled invoices
DO $$
DECLARE v_def text; v_new text;
BEGIN
  SELECT pg_get_functiondef('public.get_vat_report(integer,integer)'::regprocedure) INTO v_def;
  v_new := replace(v_def, 'AND s2.created_at >= v_from AND s2.created_at < v_to', 'AND s2.created_at >= v_from AND s2.created_at < v_to AND s2.status <> ''cancelled''');
  v_new := replace(v_new, 'AND s.created_at >= v_from AND s.created_at < v_to;', 'AND s.created_at >= v_from AND s.created_at < v_to AND s.status <> ''cancelled'';');
  EXECUTE v_new;
END $$;