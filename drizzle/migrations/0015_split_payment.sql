ALTER TABLE public.sales ADD COLUMN IF NOT EXISTS cash_amount numeric(12,3), ADD COLUMN IF NOT EXISTS credit_amount numeric(12,3);

DO $mig$
DECLARE d text; n text;
BEGIN
 SELECT pg_get_functiondef('public.process_sale(jsonb,numeric,numeric,numeric,numeric,text,uuid,integer,boolean,integer)'::regprocedure) INTO d;
 n := replace(d, 'p_points_per_dinar integer DEFAULT 1)', 'p_points_per_dinar integer DEFAULT 1, p_cash_amount numeric DEFAULT NULL::numeric)');
 n := replace(n, $s$v_normalized jsonb := '[]'::jsonb;$s$, $s$v_normalized jsonb := '[]'::jsonb;
  v_split_cash numeric := 0;
  v_split_credit numeric := 0;$s$);
 n := replace(n, $s$IF p_payment_method NOT IN ('cash','credit') THEN$s$, $s$IF p_payment_method NOT IN ('cash','credit','split') THEN$s$);
 n := replace(n, '  INSERT INTO public.invoice_counters', $s$  IF p_payment_method = 'split' THEN
    IF p_customer_id IS NULL THEN RAISE EXCEPTION 'SPLIT_REQUIRES_CUSTOMER'; END IF;
    v_split_cash := ROUND(COALESCE(p_cash_amount, 0), 3);
    IF v_split_cash <= 0 OR v_split_cash >= v_calc_total THEN RAISE EXCEPTION 'INVALID_SPLIT_AMOUNTS'; END IF;
    v_split_credit := v_calc_total - v_split_cash;
    SELECT credit_limit, credit_balance INTO v_credit_limit, v_current_credit
    FROM public.customers WHERE id = p_customer_id AND user_id = v_user_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Customer not found or access denied'; END IF;
    IF v_credit_limit > 0 AND (v_current_credit + v_split_credit) > v_credit_limit THEN
      RAISE EXCEPTION 'CREDIT_LIMIT_EXCEEDED: limit=%, current=%, requested=%', v_credit_limit, v_current_credit, v_split_credit;
    END IF;
  END IF;

  INSERT INTO public.invoice_counters$s$);
 n := replace(n, E'    IF p_payment_method = \'credit\' THEN\n      UPDATE public.customers SET credit_balance = credit_balance + v_calc_total',
   E'    IF p_payment_method IN (\'credit\',\'split\') THEN\n      UPDATE public.customers SET credit_balance = credit_balance + CASE WHEN p_payment_method = \'split\' THEN v_split_credit ELSE v_calc_total END');
 n := replace(n, '  UPDATE public.sales SET cash_credited = CASE WHEN p_payment_method = ''cash'' AND p_auto_add_to_cashbox THEN v_calc_total ELSE 0 END,',
   $s$  IF p_payment_method = 'split' AND p_auto_add_to_cashbox THEN
    INSERT INTO public.cash_box_transactions (user_id, type, amount, category, description)
    VALUES (v_user_id, 'add', v_split_cash, 'sales', 'مبيعات - فاتورة ' || v_invoice_number || ' (جزء نقدي)');
  END IF;

  UPDATE public.sales SET cash_credited = CASE WHEN p_payment_method = 'cash' AND p_auto_add_to_cashbox THEN v_calc_total WHEN p_payment_method = 'split' AND p_auto_add_to_cashbox THEN v_split_cash ELSE 0 END,
    cash_amount = CASE p_payment_method WHEN 'cash' THEN v_calc_total WHEN 'split' THEN v_split_cash ELSE 0 END,
    credit_amount = CASE p_payment_method WHEN 'credit' THEN v_calc_total WHEN 'split' THEN v_split_credit ELSE 0 END,$s$);
 IF n = d OR position('v_split_credit ELSE v_calc_total' in n) = 0 OR position('(جزء نقدي)' in n) = 0 OR position('SPLIT_REQUIRES_CUSTOMER' in n) = 0 THEN
   RAISE EXCEPTION 'process_sale split patch failed';
 END IF;
 EXECUTE n;
 DROP FUNCTION public.process_sale(jsonb,numeric,numeric,numeric,numeric,text,uuid,integer,boolean,integer);

 SELECT pg_get_functiondef('public.cancel_sale(uuid,text)'::regprocedure) INTO d;
 n := replace(d, 'v_sale.payment_method=''credit'' AND (SELECT credit_balance FROM public.customers WHERE id=v_sale.customer_id) < v_sale.total',
   'v_sale.payment_method IN (''credit'',''split'') AND (SELECT credit_balance FROM public.customers WHERE id=v_sale.customer_id) < COALESCE(v_sale.credit_amount, v_sale.total)');
 n := replace(n, 'IF v_sale.payment_method = ''cash'' AND COALESCE(v_sale.cash_credited,0) > 0 THEN',
   'IF v_sale.payment_method IN (''cash'',''split'') AND COALESCE(v_sale.cash_credited,0) > 0 THEN');
 n := replace(n, E'    IF v_sale.payment_method = \'credit\' THEN\n      UPDATE public.customers SET credit_balance = credit_balance - v_sale.total',
   E'    IF v_sale.payment_method IN (\'credit\',\'split\') THEN\n      UPDATE public.customers SET credit_balance = credit_balance - COALESCE(v_sale.credit_amount, v_sale.total)');
 IF (length(n) - length(replace(n, '''split''', ''))) / length('''split''') <> 3 THEN
   RAISE EXCEPTION 'cancel_sale split patch failed';
 END IF;
 EXECUTE n;
END $mig$;