CREATE TABLE IF NOT EXISTS public.academy_holidays (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academy_id uuid NOT NULL REFERENCES public.academies(id) ON DELETE CASCADE,
  teacher_id uuid NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  holiday_date date NOT NULL,
  label text NOT NULL,
  all_day boolean NOT NULL DEFAULT true,
  created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS academy_holidays_unique_scope
ON public.academy_holidays(academy_id,holiday_date,coalesce(teacher_id,'00000000-0000-0000-0000-000000000000'::uuid));
ALTER TABLE public.academy_holidays ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_holidays FROM PUBLIC,anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.academy_holidays TO authenticated;
DROP POLICY IF EXISTS academy_holidays_member_read ON public.academy_holidays;
CREATE POLICY academy_holidays_member_read ON public.academy_holidays FOR SELECT TO authenticated
USING (public.is_platform_super_admin() OR public.has_academy_role(academy_id,NULL::text[]));
DROP POLICY IF EXISTS academy_holidays_owner_manage ON public.academy_holidays;
CREATE POLICY academy_holidays_owner_manage ON public.academy_holidays FOR ALL TO authenticated
USING (public.is_platform_super_admin() OR public.has_academy_role(academy_id,ARRAY['owner','admin']))
WITH CHECK (public.is_platform_super_admin() OR public.has_academy_role(academy_id,ARRAY['owner','admin']));
DROP POLICY IF EXISTS academy_holidays_tenant_scope ON public.academy_holidays;
CREATE POLICY academy_holidays_tenant_scope ON public.academy_holidays AS RESTRICTIVE FOR ALL TO authenticated
USING (public.is_platform_super_admin() OR public.has_academy_role(academy_id,NULL::text[]))
WITH CHECK (public.is_platform_super_admin() OR public.has_academy_role(academy_id,NULL::text[]));
CREATE OR REPLACE FUNCTION public.prevent_teacher_class_on_holiday()
RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public,pg_temp
AS $$
DECLARE v_label text;
BEGIN
  SELECT h.label INTO v_label FROM public.academy_holidays h
  WHERE h.academy_id=NEW.academy_id AND h.holiday_date=NEW.class_date
    AND (h.teacher_id IS NULL OR h.teacher_id=NEW.teacher_id) LIMIT 1;
  IF v_label IS NOT NULL THEN
    RAISE EXCEPTION 'Class cannot be scheduled on academy holiday: %',v_label USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.prevent_teacher_class_on_holiday() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS trg_prevent_teacher_class_on_holiday ON public.teacher_class_sessions;
CREATE TRIGGER trg_prevent_teacher_class_on_holiday
BEFORE INSERT OR UPDATE OF academy_id,teacher_id,class_date ON public.teacher_class_sessions
FOR EACH ROW EXECUTE FUNCTION public.prevent_teacher_class_on_holiday();
