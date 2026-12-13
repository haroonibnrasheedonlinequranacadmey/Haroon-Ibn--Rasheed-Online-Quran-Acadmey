-- Prevent recurring class conflicts per teacher and student, including concurrent writes.
CREATE OR REPLACE FUNCTION public.prevent_recurring_class_overlap()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_lock_key text;
BEGIN
  IF NEW.active IS DISTINCT FROM true THEN
    RETURN NEW;
  END IF;

  IF NEW.duration_minutes IS NULL OR NEW.duration_minutes < 1 OR NEW.duration_minutes > 240 THEN
    RAISE EXCEPTION 'Class duration must be between 1 and 240 minutes'
      USING ERRCODE = '22023';
  END IF;

  IF NEW.academy_id IS NULL THEN
    RAISE EXCEPTION 'Every class schedule must belong to an academy'
      USING ERRCODE = '23502';
  END IF;

  FOR v_lock_key IN
    SELECT DISTINCT x
    FROM unnest(ARRAY['teacher:' || NEW.teacher_id::text, 'student:' || NEW.student_id::text]) AS x
    ORDER BY x
  LOOP
    PERFORM pg_advisory_xact_lock(hashtextextended(v_lock_key, 0));
  END LOOP;

  IF EXISTS (
    SELECT 1
    FROM public.class_schedules s
    WHERE s.id IS DISTINCT FROM NEW.id
      AND s.academy_id = NEW.academy_id
      AND s.active = true
      AND s.class_days && NEW.class_days
      AND (s.teacher_id = NEW.teacher_id OR s.student_id = NEW.student_id)
      AND NEW.class_time < s.class_time + make_interval(mins => s.duration_minutes)
      AND s.class_time < NEW.class_time + make_interval(mins => NEW.duration_minutes)
  ) THEN
    RAISE EXCEPTION 'This teacher or student already has a class during the selected time on at least one selected day'
      USING ERRCODE = '23P01';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_recurring_class_overlap ON public.class_schedules;
CREATE TRIGGER trg_prevent_recurring_class_overlap
BEFORE INSERT OR UPDATE OF academy_id, teacher_id, student_id, class_days, class_time, duration_minutes, active
ON public.class_schedules
FOR EACH ROW
EXECUTE FUNCTION public.prevent_recurring_class_overlap();

CREATE INDEX IF NOT EXISTS idx_class_schedules_teacher_active_days
  ON public.class_schedules (academy_id, teacher_id) WHERE active = true;
CREATE INDEX IF NOT EXISTS idx_class_schedules_student_active_days
  ON public.class_schedules (academy_id, student_id) WHERE active = true;

-- Private tenant-scoped file area for payment proofs and academy documents.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('academy-private','academy-private',false,10485760,
        ARRAY['image/jpeg','image/png','image/webp','application/pdf'])
ON CONFLICT (id) DO UPDATE
SET public = false, file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp','application/pdf'];

DROP POLICY IF EXISTS academy_private_select ON storage.objects;
CREATE POLICY academy_private_select ON storage.objects FOR SELECT TO authenticated
USING (bucket_id='academy-private'
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND public.has_academy_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin','teacher','student','parent']));

DROP POLICY IF EXISTS academy_private_insert ON storage.objects;
CREATE POLICY academy_private_insert ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id='academy-private'
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND public.has_academy_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin','teacher','student','parent']));

DROP POLICY IF EXISTS academy_private_update ON storage.objects;
CREATE POLICY academy_private_update ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id='academy-private' AND owner_id=auth.uid()::text
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND public.has_academy_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin','teacher','student','parent']))
WITH CHECK (bucket_id='academy-private' AND owner_id=auth.uid()::text
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND public.has_academy_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin','teacher','student','parent']));

DROP POLICY IF EXISTS academy_private_delete ON storage.objects;
CREATE POLICY academy_private_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id='academy-private' AND (
  owner_id=auth.uid()::text OR (
    (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    AND public.has_academy_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin'])
  )
));
