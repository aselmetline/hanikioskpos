ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_financial_service boolean NOT NULL DEFAULT false;
ALTER TABLE public.sale_items ADD COLUMN IF NOT EXISTS is_financial_service boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS service_amount numeric(12,3),
 ADD COLUMN IF NOT EXISTS commission_amount numeric(12,3);

DO $patch$
DECLARE d text; n text;
BEGIN
 SELECT pg_get_functiondef('public.process_sale(jsonb,numeric,numeric,numeric,numeric,text,uuid,integer,boolean,integer)'::regprocedure) INTO d;
 n := replace(d, '  v_unit_label text;', '  v_unit_label text;
  v_service boolean;
  v_principal numeric;
  v_commission numeric;
  v_normalized jsonb := ''[]''::jsonb;');
 n := replace(n, '  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP', '  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP');
 n := replace(n, '  SELECT COALESCE(tax_enabled, true),', '  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_product_id := NULLIF(v_item->>''product_id'','''')::uuid;
    v_service := false;
    IF v_product_id IS NOT NULL THEN
      SELECT category=''services'' OR is_financial_service INTO v_service FROM public.products WHERE id=v_product_id AND user_id=v_user_id FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION ''Product not found or access denied''; END IF;
    END IF;
    IF v_service THEN
      v_principal := (v_item->>''service_amount'')::numeric;
      v_commission := (v_item->>''commission_amount'')::numeric;
      IF v_principal IS NULL OR v_commission IS NULL OR v_principal<=0 OR v_commission<0 OR v_principal>9999999.999 OR v_commission>9999999.999 OR v_principal<>round(v_principal,3) OR v_commission<>round(v_commission,3) THEN RAISE EXCEPTION ''INVALID_SERVICE_AMOUNTS''; END IF;
      IF (v_item->>''quantity'')::numeric IS DISTINCT FROM 1::numeric OR COALESCE((v_item->>''discount'')::numeric,0)<>0 OR COALESCE((v_item->>''sub_unit'')::boolean,false) THEN RAISE EXCEPTION ''INVALID_SERVICE_LINE''; END IF;
      v_item := v_item || jsonb_build_object(''price'',v_principal+v_commission,''tax_rate'',0,''is_financial_service'',true);
    ELSE
      IF v_item ? ''service_amount'' AND v_item->>''service_amount'' IS NOT NULL OR COALESCE((v_item->>''is_financial_service'')::boolean,false) THEN RAISE EXCEPTION ''Product is not a financial service''; END IF;
      v_item := v_item || jsonb_build_object(''is_financial_service'',false);
    END IF;
    v_normalized := v_normalized || jsonb_build_array(v_item);
  END LOOP;
  p_items := v_normalized;

  SELECT COALESCE(tax_enabled, true),');
 n := replace(n, '    IF v_product_id IS NOT NULL AND v_is_sub THEN', '    v_service := COALESCE((v_item->>''is_financial_service'')::boolean,false);
    IF v_service THEN
      SELECT unit INTO v_unit_label FROM public.products WHERE id=v_product_id AND user_id=v_user_id;
    ELSIF v_product_id IS NOT NULL AND v_is_sub THEN');
 n := replace(n, 'tax_rate, product_unit, is_sub_unit)', 'tax_rate, product_unit, is_sub_unit, is_financial_service, service_amount, commission_amount)');
 n := replace(n, 'v_line_rate, v_unit_label, v_is_sub);', 'v_line_rate, v_unit_label, v_is_sub, v_service,
            CASE WHEN v_service THEN (v_item->>''service_amount'')::numeric END,
            CASE WHEN v_service THEN (v_item->>''commission_amount'')::numeric END);');
 IF n=d OR position('p_items := v_normalized' in n)=0 OR position('ELSIF v_product_id IS NOT NULL AND v_is_sub' in n)=0 OR position('v_is_sub, v_service' in n)=0 THEN RAISE EXCEPTION 'Financial service patch failed'; END IF;
 EXECUTE n;
 SELECT pg_get_functiondef('public.cancel_sale(uuid,text)'::regprocedure) INTO d;
 n := replace(d, 'WHERE sale_id = p_sale_id AND product_id IS NOT NULL LOOP', 'WHERE sale_id = p_sale_id AND product_id IS NOT NULL AND NOT is_financial_service LOOP');
 IF n=d THEN RAISE EXCEPTION 'Service cancellation patch failed'; END IF;
 EXECUTE n;
END $patch$;

CREATE OR REPLACE FUNCTION public.validate_financial_sale_item() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.is_financial_service THEN
  IF NEW.service_amount IS NULL OR NEW.commission_amount IS NULL OR NEW.service_amount<=0 OR NEW.commission_amount<0 OR NEW.service_amount>9999999.999 OR NEW.commission_amount>9999999.999 OR NEW.price<>NEW.service_amount+NEW.commission_amount OR NEW.quantity_decimal<>1 OR NEW.discount<>0 OR NEW.is_sub_unit THEN RAISE EXCEPTION 'INVALID_SERVICE_LINE'; END IF;
 ELSE
  IF NEW.service_amount IS NOT NULL OR NEW.commission_amount IS NOT NULL THEN RAISE EXCEPTION 'INVALID_SERVICE_LINE'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_financial_sale_item BEFORE INSERT OR UPDATE ON public.sale_items FOR EACH ROW EXECUTE FUNCTION public.validate_financial_sale_item();