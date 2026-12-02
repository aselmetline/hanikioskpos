-- Integration regression tests. Run as the migration owner, not sandbox_exec.
-- Every fixture is rolled back by a subtransaction, including audit/cash rows.
DO $test$
DECLARE
  v_owner uuid;
  v_product uuid;
  v_customer uuid;
  v_sale uuid;
  v_result jsonb;
  v_case integer;
  v_count integer;
  v_stock numeric;
  v_loose numeric;
  v_points integer;
  v_debt numeric;
  v_row record;
  v_failed boolean;
BEGIN
  SELECT user_id INTO v_owner FROM public.user_roles WHERE role='admin' LIMIT 1;
  IF v_owner IS NULL THEN RAISE EXCEPTION 'A test administrator is required'; END IF;
  FOR v_case IN 1..15 LOOP
    BEGIN
      PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
      INSERT INTO public.products(user_id,name,name_ar,price,cost,category,unit,stock_decimal,has_sub_units,sub_units_count,loose_stock)
        VALUES(v_owner,'Cancellation regression fixture','اختبار إلغاء',4,2,'test','لتر',10,true,20,3) RETURNING id INTO v_product;
      INSERT INTO public.customers(user_id,name,points,credit_balance)
        VALUES(v_owner,'Cancellation regression fixture',20,30) RETURNING id INTO v_customer;
      INSERT INTO public.sales(user_id,subtotal,tax,discount,total,payment_method,customer_id,points_earned,points_redeemed,cash_credited)
        VALUES(v_owner,6,0,0,6,'cash',v_customer,8,3,6) RETURNING id INTO v_sale;
      INSERT INTO public.sale_items(sale_id,product_id,product_name,price,quantity_decimal,discount,total,product_unit,is_sub_unit)
        VALUES(v_sale,v_product,'Cancellation regression fixture',4,0.750,0,3,'لتر',false);

      IF v_case=2 THEN UPDATE public.sale_items SET is_sub_unit=true,quantity_decimal=5 WHERE sale_id=v_sale; END IF;
      IF v_case=3 THEN UPDATE public.sale_items SET quantity_decimal=1 WHERE sale_id=v_sale; END IF;
      IF v_case=5 THEN UPDATE public.sales SET cash_credited=0 WHERE id=v_sale; END IF;
      IF v_case=6 THEN UPDATE public.sales SET payment_method='credit',cash_credited=0 WHERE id=v_sale; END IF;
      IF v_case=10 THEN PERFORM set_config('request.jwt.claim.sub',gen_random_uuid()::text,true); END IF;
      IF v_case=12 THEN UPDATE public.sales SET points_earned=NULL WHERE id=v_sale; END IF;
      IF v_case=14 THEN UPDATE public.customers SET points=0 WHERE id=v_customer; END IF;
      IF v_case=15 THEN
        UPDATE public.sales SET payment_method='credit' WHERE id=v_sale;
        UPDATE public.customers SET credit_balance=1 WHERE id=v_customer;
      END IF;

      IF v_case IN (9,10,11,12,14,15) THEN
        v_failed:=false;
        BEGIN
          IF v_case=11 THEN UPDATE public.sales SET status='cancelled' WHERE id=v_sale;
          ELSE PERFORM public.cancel_sale(v_sale,CASE WHEN v_case=9 THEN '  ' ELSE 'customer return' END); END IF;
        EXCEPTION WHEN OTHERS THEN
          IF position(CASE v_case WHEN 9 THEN 'Cancellation reason is required' WHEN 10 THEN 'Insufficient permissions'
            WHEN 11 THEN 'Use cancel_sale' WHEN 12 THEN 'LEGACY_POINTS_UNKNOWN' WHEN 14 THEN 'POINTS_ALREADY_SPENT'
            WHEN 15 THEN 'CREDIT_ALREADY_PAID' END IN SQLERRM)=0 THEN RAISE; END IF;
          v_failed:=true;
        END;
        IF NOT v_failed THEN RAISE EXCEPTION 'Case % accepted a forbidden cancellation',v_case; END IF;
        SELECT stock_decimal INTO v_stock FROM public.products WHERE id=v_product;
        IF v_stock<>10 THEN RAISE EXCEPTION 'Failed cancellation changed stock'; END IF;
      ELSE
        v_result:=public.cancel_sale(v_sale,'customer return');
        SELECT stock_decimal,loose_stock INTO v_stock,v_loose FROM public.products WHERE id=v_product;
        SELECT points,credit_balance INTO v_points,v_debt FROM public.customers WHERE id=v_customer;
        CASE v_case
          WHEN 1 THEN IF v_stock<>10.750 THEN RAISE EXCEPTION 'Decimal stock reversal failed'; END IF;
          WHEN 2 THEN IF v_stock<>10 OR v_loose<>8 THEN RAISE EXCEPTION 'Loose cigarette reversal failed'; END IF;
          WHEN 3 THEN IF v_stock<>11 OR v_loose<>3 THEN RAISE EXCEPTION 'Whole pack reversal failed'; END IF;
          WHEN 4 THEN
            SELECT count(*) INTO v_count FROM public.cash_box_transactions WHERE user_id=v_owner AND category='refund'
              AND description='إلغاء فاتورة  - customer return' AND created_at=transaction_timestamp() AND amount=6;
            IF v_count<>1 OR (v_result->>'cash_refund')::numeric<>6 THEN RAISE EXCEPTION 'Cash reversal failed'; END IF;
          WHEN 5 THEN IF (v_result->>'cash_refund')::numeric<>0 THEN RAISE EXCEPTION 'Uncredited sale withdrew cash'; END IF;
          WHEN 6 THEN IF v_debt<>24 THEN RAISE EXCEPTION 'Credit reversal failed'; END IF;
          WHEN 7 THEN
            IF v_points<>15 THEN RAISE EXCEPTION 'Loyalty reversal failed'; END IF;
            SELECT count(*) INTO v_count FROM public.points_transactions WHERE customer_id=v_customer AND points=-8 AND type='redeem';
            IF v_count<>1 THEN RAISE EXCEPTION 'Earned points not reversed'; END IF;
            SELECT count(*) INTO v_count FROM public.points_transactions WHERE customer_id=v_customer AND points=3 AND type='earn';
            IF v_count<>1 THEN RAISE EXCEPTION 'Redeemed points not returned'; END IF;
          WHEN 8 THEN
            v_failed:=false;
            BEGIN PERFORM public.cancel_sale(v_sale,'again');
            EXCEPTION WHEN OTHERS THEN
              IF position('SALE_ALREADY_CANCELLED' IN SQLERRM)=0 THEN RAISE; END IF;
              v_failed:=true;
            END;
            IF NOT v_failed THEN RAISE EXCEPTION 'Duplicate cancellation accepted'; END IF;
            SELECT stock_decimal INTO v_stock FROM public.products WHERE id=v_product;
            IF v_stock<>10.750 THEN RAISE EXCEPTION 'Stock restored twice'; END IF;
          WHEN 13 THEN
            SELECT * INTO v_row FROM public.sales WHERE id=v_sale;
            IF v_row.status<>'cancelled' OR v_row.cancellation_reason<>'customer return' OR v_row.cancelled_at IS NULL
              OR v_row.cancelled_by<>v_owner THEN RAISE EXCEPTION 'Cancellation audit failed'; END IF;
          ELSE RAISE EXCEPTION 'Unhandled case %',v_case;
        END CASE;
      END IF;
      RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='ROLLBACK_TEST_FIXTURES';
    EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
    END;
  END LOOP;
END $test$;
