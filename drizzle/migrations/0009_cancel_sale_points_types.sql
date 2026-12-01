DO $$
DECLARE v_def text;
BEGIN
  SELECT pg_get_functiondef('public.cancel_sale(uuid,text)'::regprocedure) INTO v_def;
  v_def := replace(v_def, '''cancel'', -v_earned', '''redeem'', -v_earned');
  v_def := replace(v_def, '''refund'', v_redeemed', '''earn'', v_redeemed');
  EXECUTE v_def;
END $$;