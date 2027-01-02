ALTER TABLE public.suppliers
  ADD COLUMN IF NOT EXISTS credit_balance NUMERIC NOT NULL DEFAULT 0;

ALTER TABLE public.suppliers
  ADD CONSTRAINT suppliers_credit_non_negative CHECK (credit_balance >= 0);

ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS supplier_debt_delta NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS supplier_credit_delta NUMERIC NOT NULL DEFAULT 0;

COMMENT ON COLUMN public.suppliers.credit_balance IS 'رصيد لنا عند المورد، منفصل عن الدين ولا يُعكس نقداً إلى الصندوق';
COMMENT ON COLUMN public.purchases.supplier_debt_delta IS 'أثر الفاتورة على دين المورد، للاستخدام الداخلي في عكس التعديل والحذف';
COMMENT ON COLUMN public.purchases.supplier_credit_delta IS 'أثر الفاتورة على رصيدنا عند المورد، للاستخدام الداخلي في عكس التعديل والحذف';

ALTER TABLE public.purchases DROP CONSTRAINT IF EXISTS purchases_paid_amount_check;
ALTER TABLE public.purchases
  ADD CONSTRAINT purchases_paid_amount_check CHECK (paid_amount >= 0),
  ADD CONSTRAINT purchases_supplier_required_for_credit CHECK (payment_status = 'paid' OR supplier_id IS NOT NULL),
  ADD CONSTRAINT purchases_supplier_required_for_overpayment CHECK (paid_amount <= total OR supplier_id IS NOT NULL);

CREATE UNIQUE INDEX IF NOT EXISTS supplier_transactions_purchase_payment_uidx
  ON public.supplier_transactions (purchase_id)
  WHERE purchase_id IS NOT NULL AND type = 'payment';

CREATE UNIQUE INDEX IF NOT EXISTS cash_box_transactions_purchase_uidx
  ON public.cash_box_transactions (reference_id)
  WHERE reference_type = 'purchase' AND reference_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.sync_purchase_supplier_debt()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_old_supplier uuid;
  v_old_debt_delta numeric := 0;
  v_old_credit_delta numeric := 0;
  v_legacy_debt numeric := 0;
  v_supplier uuid;
  v_user uuid;
  v_current_debt numeric;
  v_current_credit numeric;
  v_total numeric;
  v_paid numeric;
  v_remaining numeric;
  v_over numeric;
  v_credit_used numeric := 0;
  v_debt_added numeric := 0;
  v_debt_reduction numeric := 0;
  v_credit_added numeric := 0;
  v_new_debt numeric;
  v_new_credit numeric;
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW.supplier_id IS NOT DISTINCT FROM OLD.supplier_id
     AND NEW.total IS NOT DISTINCT FROM OLD.total
     AND NEW.payment_status IS NOT DISTINCT FROM OLD.payment_status
     AND NEW.paid_amount IS NOT DISTINCT FROM OLD.paid_amount THEN
    RETURN NEW;
  END IF;

  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    v_old_supplier := OLD.supplier_id;
    v_old_debt_delta := COALESCE(OLD.supplier_debt_delta, 0);
    v_old_credit_delta := COALESCE(OLD.supplier_credit_delta, 0);

    IF v_old_supplier IS NOT NULL AND v_old_debt_delta = 0 AND v_old_credit_delta = 0 THEN
      SELECT COALESCE(sum(amount), 0) INTO v_legacy_debt
      FROM public.supplier_transactions
      WHERE purchase_id = OLD.id AND type = 'debt';
      IF v_legacy_debt <> 0 THEN
        v_old_debt_delta := v_legacy_debt;
        v_old_credit_delta := -GREATEST(COALESCE(OLD.total, 0) - COALESCE(OLD.paid_amount, 0) - v_legacy_debt, 0);
      END IF;
    END IF;

    IF v_old_supplier IS NOT NULL AND (v_old_debt_delta <> 0 OR v_old_credit_delta <> 0) THEN
      SELECT debt_balance, credit_balance INTO v_current_debt, v_current_credit
      FROM public.suppliers WHERE id = v_old_supplier FOR UPDATE;
      IF NOT FOUND THEN
        RAISE EXCEPTION 'Supplier not found for purchase %', OLD.id;
      END IF;
      IF v_current_debt - v_old_debt_delta < 0 OR v_current_credit - v_old_credit_delta < 0 THEN
        RAISE EXCEPTION 'PURCHASE_EFFECT_ALREADY_USED';
      END IF;
      UPDATE public.suppliers
      SET debt_balance = debt_balance - v_old_debt_delta,
          credit_balance = credit_balance - v_old_credit_delta,
          updated_at = now()
      WHERE id = v_old_supplier;
    END IF;

    DELETE FROM public.supplier_transactions WHERE purchase_id = OLD.id;
    DELETE FROM public.cash_box_transactions
    WHERE reference_id = OLD.id AND reference_type = 'purchase';

    IF TG_OP = 'DELETE' THEN
      RETURN OLD;
    END IF;
  END IF;

  v_supplier := NEW.supplier_id;
  v_user := NEW.user_id;
  v_total := ROUND(COALESCE(NEW.total, 0), 3);
  v_paid := ROUND(COALESCE(NEW.paid_amount, 0), 3);
  v_remaining := GREATEST(v_total - v_paid, 0);
  v_over := GREATEST(v_paid - v_total, 0);

  IF v_supplier IS NULL AND (NEW.payment_status IN ('credit', 'partial') OR v_over > 0) THEN
    RAISE EXCEPTION 'SUPPLIER_REQUIRED_FOR_PURCHASE_PAYMENT';
  END IF;

  IF v_supplier IS NOT NULL THEN
    SELECT debt_balance, credit_balance INTO v_current_debt, v_current_credit
    FROM public.suppliers
    WHERE id = v_supplier AND user_id = v_user
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Supplier not found or access denied';
    END IF;

    v_credit_used := LEAST(v_remaining, v_current_credit);
    v_debt_added := v_remaining - v_credit_used;
    v_debt_reduction := LEAST(v_over, v_current_debt);
    v_credit_added := v_over - v_debt_reduction;
    v_new_debt := v_current_debt + v_debt_added - v_debt_reduction;
    v_new_credit := v_current_credit - v_credit_used + v_credit_added;

    IF v_new_debt < 0 OR v_new_credit < 0 THEN
      RAISE EXCEPTION 'NEGATIVE_SUPPLIER_BALANCE';
    END IF;

    UPDATE public.suppliers
    SET debt_balance = v_new_debt,
        credit_balance = v_new_credit,
        updated_at = now()
    WHERE id = v_supplier;

    IF v_debt_added > 0 THEN
      INSERT INTO public.supplier_transactions
        (user_id, supplier_id, type, amount, balance_after, from_cashbox, notes, purchase_id)
      VALUES
        (v_user, v_supplier, 'debt', v_debt_added, v_new_debt, false,
         'شراء بالدين - فاتورة ' || NEW.invoice_number, NEW.id);
    END IF;

    IF v_over > 0 THEN
      INSERT INTO public.supplier_transactions
        (user_id, supplier_id, type, amount, balance_after, from_cashbox, notes, purchase_id)
      VALUES
        (v_user, v_supplier, 'payment', v_over, v_new_debt, true,
         'دفع زائد عن فاتورة #' || NEW.invoice_number, NEW.id);
    END IF;
  END IF;

  IF v_paid > 0 THEN
    INSERT INTO public.cash_box_transactions
      (user_id, type, amount, category, description, reference_id, reference_type)
    VALUES
      (v_user, 'deduct', v_paid, 'purchases',
       'مشتريات - فاتورة ' || NEW.invoice_number, NEW.id, 'purchase');
  END IF;

  UPDATE public.purchases
  SET supplier_debt_delta = v_debt_added - v_debt_reduction,
      supplier_credit_delta = v_credit_added - v_credit_used
  WHERE id = NEW.id;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.guard_purchase_delete()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  UPDATE public.products p
  SET stock_decimal = COALESCE(p.stock_decimal, p.stock) - agg.qty
  FROM (
    SELECT product_id, SUM(COALESCE(quantity_decimal, quantity)) AS qty
    FROM public.purchase_items
    WHERE purchase_id = OLD.id AND product_id IS NOT NULL
    GROUP BY product_id
  ) agg
  WHERE p.id = agg.product_id;
  RETURN OLD;
END;
$function$;

DROP TRIGGER IF EXISTS purchases_sync_supplier_debt ON public.purchases;
DROP TRIGGER IF EXISTS purchases_sync_supplier_debt_delete ON public.purchases;

CREATE TRIGGER purchases_sync_supplier_debt
AFTER INSERT OR UPDATE OF supplier_id, total, payment_status, paid_amount
ON public.purchases
FOR EACH ROW EXECUTE FUNCTION public.sync_purchase_supplier_debt();

CREATE TRIGGER purchases_sync_supplier_debt_delete
BEFORE DELETE ON public.purchases
FOR EACH ROW EXECUTE FUNCTION public.sync_purchase_supplier_debt();