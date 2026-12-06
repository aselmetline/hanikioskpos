DO $patch$
DECLARE d text; n text;
BEGIN
 SELECT pg_get_functiondef('public.process_sale(jsonb,numeric,numeric,numeric,numeric,text,uuid,integer,boolean,integer)'::regprocedure) INTO d;
 n := replace(d, '    IF v_service THEN
      SELECT unit INTO v_unit_label FROM public.products WHERE id=v_product_id AND user_id=v_user_id;', '    IF v_service THEN
      UPDATE public.products SET stock_decimal = stock_decimal - (v_item->>''service_amount'')::numeric, updated_at = now()
      WHERE id=v_product_id AND user_id=v_user_id AND stock_decimal >= (v_item->>''service_amount'')::numeric
      RETURNING unit, name_ar INTO v_unit_label, v_product_name;
      IF NOT FOUND THEN
        SELECT stock_decimal, name_ar INTO v_current_stock, v_product_name FROM public.products WHERE id=v_product_id AND user_id=v_user_id;
        RAISE EXCEPTION ''Insufficient stock_decimal for product %: available %, requested %'', v_product_name, v_current_stock, (v_item->>''service_amount'')::numeric;
      END IF;');
 IF n=d THEN RAISE EXCEPTION 'process_sale patch failed'; END IF;
 EXECUTE n;
 SELECT pg_get_functiondef('public.cancel_sale(uuid,text)'::regprocedure) INTO d;
 n := replace(d, 'WHERE sale_id = p_sale_id AND product_id IS NOT NULL AND NOT is_financial_service LOOP
    IF v_item.is_sub_unit THEN', 'WHERE sale_id = p_sale_id AND product_id IS NOT NULL LOOP
    IF v_item.is_financial_service THEN
      UPDATE public.products SET stock_decimal = stock_decimal + COALESCE(v_item.service_amount,0), updated_at = now()
      WHERE id = v_item.product_id AND user_id = v_user;
    ELSIF v_item.is_sub_unit THEN');
 IF n=d THEN RAISE EXCEPTION 'cancel_sale patch failed'; END IF;
 EXECUTE n;
END $patch$;