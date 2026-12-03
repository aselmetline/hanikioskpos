CREATE TABLE public.product_categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, key text NOT NULL,
 name_ar text NOT NULL CHECK (char_length(btrim(name_ar)) BETWEEN 1 AND 100),
 name_fr text NOT NULL CHECK (char_length(btrim(name_fr)) BETWEEN 1 AND 100),
 icon text NOT NULL DEFAULT '📦' CHECK (char_length(icon) BETWEEN 1 AND 16),
 sort_order integer NOT NULL DEFAULT 0, is_active boolean NOT NULL DEFAULT true,
 UNIQUE(user_id,key)
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.product_categories TO authenticated;
GRANT ALL ON public.product_categories TO service_role;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY product_categories_read ON public.product_categories FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE POLICY product_categories_insert ON public.product_categories FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager'))));
CREATE POLICY product_categories_update ON public.product_categories FOR UPDATE TO authenticated USING (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager')))) WITH CHECK (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager'))));
CREATE POLICY product_categories_delete ON public.product_categories FOR DELETE TO authenticated USING (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager'))));
CREATE TABLE public.expense_categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, key text NOT NULL,
 name_ar text NOT NULL CHECK (char_length(btrim(name_ar)) BETWEEN 1 AND 100),
 name_fr text NOT NULL CHECK (char_length(btrim(name_fr)) BETWEEN 1 AND 100),
 icon text NOT NULL DEFAULT '📋' CHECK (char_length(icon) BETWEEN 1 AND 16),
 sort_order integer NOT NULL DEFAULT 0, is_active boolean NOT NULL DEFAULT true,
 UNIQUE(user_id,key)
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.expense_categories TO authenticated;
GRANT ALL ON public.expense_categories TO service_role;
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY expense_categories_read ON public.expense_categories FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE POLICY expense_categories_insert ON public.expense_categories FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager'))));
CREATE POLICY expense_categories_update ON public.expense_categories FOR UPDATE TO authenticated USING (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager')))) WITH CHECK (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager'))));
CREATE POLICY expense_categories_delete ON public.expense_categories FOR DELETE TO authenticated USING (user_id=(select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'manager'))));
CREATE OR REPLACE FUNCTION public.seed_pos_categories(p_user_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.product_categories(user_id,key,name_ar,name_fr,icon,sort_order)
 SELECT p_user_id,key,name_ar,name_fr,icon,sort_order FROM (VALUES
 ('daily','يومي','Quotidien','🥛',1),('drinks','مشروبات','Boissons','🥤',2),('tobacco','تبغ','Tabac','🚬',3),('school','مدرسي','Scolaire','📚',4),('oils','زيوت','Huiles','🛢️',5),('services','خدمات','Services','📱',6)
 ) AS d(key,name_ar,name_fr,icon,sort_order) ON CONFLICT(user_id,key) DO NOTHING;
 INSERT INTO public.expense_categories(user_id,key,name_ar,name_fr,icon,sort_order)
 SELECT p_user_id,key,name_ar,name_fr,icon,sort_order FROM (VALUES
 ('electricity','كهرباء','Électricité','⚡',1),('rent','إيجار','Loyer','🏠',2),('salaries','رواتب','Salaires','👷',3),('supplies','لوازم','Fournitures','📦',4),('maintenance','صيانة','Maintenance','🔧',5),('transport','نقل','Transport','🚗',6),('other','أخرى','Autres','📋',7)
 ) AS d(key,name_ar,name_fr,icon,sort_order) ON CONFLICT(user_id,key) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.seed_pos_categories(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.seed_pos_categories(uuid) TO service_role;
DO $$ DECLARE u uuid; BEGIN FOR u IN SELECT user_id FROM public.user_settings UNION SELECT user_id FROM public.profiles UNION SELECT user_id FROM public.products UNION SELECT user_id FROM public.expenses LOOP PERFORM public.seed_pos_categories(u); END LOOP; END $$;
CREATE OR REPLACE FUNCTION public.seed_profile_categories() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN PERFORM public.seed_pos_categories(NEW.user_id); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.seed_profile_categories() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER seed_profile_categories AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.seed_profile_categories();
INSERT INTO public.product_categories(user_id,key,name_ar,name_fr) SELECT DISTINCT user_id,category,category,category FROM public.products ON CONFLICT(user_id,key) DO NOTHING;
INSERT INTO public.expense_categories(user_id,key,name_ar,name_fr) SELECT DISTINCT user_id,category,category,category FROM public.expenses ON CONFLICT(user_id,key) DO NOTHING;
CREATE OR REPLACE FUNCTION public.register_legacy_pos_category() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_TABLE_NAME='products' THEN
  INSERT INTO public.product_categories(user_id,key,name_ar,name_fr) VALUES(NEW.user_id,NEW.category,NEW.category,NEW.category) ON CONFLICT(user_id,key) DO NOTHING;
 ELSE
  INSERT INTO public.expense_categories(user_id,key,name_ar,name_fr) VALUES(NEW.user_id,NEW.category,NEW.category,NEW.category) ON CONFLICT(user_id,key) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.register_legacy_pos_category() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER register_product_category BEFORE INSERT OR UPDATE OF category,user_id ON public.products FOR EACH ROW EXECUTE FUNCTION public.register_legacy_pos_category();
CREATE TRIGGER register_expense_category BEFORE INSERT OR UPDATE OF category,user_id ON public.expenses FOR EACH ROW EXECUTE FUNCTION public.register_legacy_pos_category();
CREATE INDEX products_user_category_idx ON public.products(user_id,category);
CREATE INDEX expenses_user_category_idx ON public.expenses(user_id,category);
ALTER TABLE public.products ADD CONSTRAINT products_category_reference FOREIGN KEY(user_id,category) REFERENCES public.product_categories(user_id,key) ON DELETE RESTRICT;
ALTER TABLE public.expenses ADD CONSTRAINT expenses_category_reference FOREIGN KEY(user_id,category) REFERENCES public.expense_categories(user_id,key) ON DELETE RESTRICT;
CREATE OR REPLACE FUNCTION public.guard_category_identity() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.key IS DISTINCT FROM OLD.key THEN RAISE EXCEPTION 'Category identity cannot change'; END IF; RETURN NEW; END $$;
CREATE TRIGGER guard_product_category_identity BEFORE UPDATE ON public.product_categories FOR EACH ROW EXECUTE FUNCTION public.guard_category_identity();
CREATE TRIGGER guard_expense_category_identity BEFORE UPDATE ON public.expense_categories FOR EACH ROW EXECUTE FUNCTION public.guard_category_identity();
CREATE UNIQUE INDEX product_categories_name_ar_idx ON public.product_categories(user_id,lower(btrim(name_ar)));
CREATE UNIQUE INDEX expense_categories_name_ar_idx ON public.expense_categories(user_id,lower(btrim(name_ar)));