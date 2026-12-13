CREATE OR REPLACE FUNCTION public.get_parent_portal_overview()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_result jsonb;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '28000';
  END IF;

  SELECT jsonb_build_object(
    'children',
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'student_id', s.id,
          'full_name', s.full_name,
          'course', s.course,
          'status', s.status,
          'timezone', s.timezone,
          'schedules', COALESCE((
            SELECT jsonb_agg(jsonb_build_object(
              'course', cs.course,
              'days', cs.class_days,
              'time', cs.class_time,
              'duration_minutes', cs.duration_minutes,
              'timezone', cs.schedule_timezone
            ) ORDER BY cs.class_time)
            FROM public.class_schedules cs
            WHERE cs.academy_id = l.academy_id
              AND cs.student_id = s.id
              AND cs.active = true
          ), '[]'::jsonb)
        ) ORDER BY s.full_name
      ),
      '[]'::jsonb
    )
  )
  INTO v_result
  FROM public.academy_parent_links l
  JOIN public.students s
    ON s.id = l.student_id
   AND s.academy_id = l.academy_id
  WHERE l.parent_user_id = v_uid;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_parent_portal_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_parent_portal_overview() TO authenticated;
