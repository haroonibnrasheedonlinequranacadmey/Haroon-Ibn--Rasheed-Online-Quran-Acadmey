CREATE OR REPLACE FUNCTION public.get_parent_portal_overview()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v_uid uuid := auth.uid(); v_result jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.academy_parent_links l WHERE l.parent_user_id=v_uid AND public.has_academy_role(l.academy_id,ARRAY['parent'])) THEN
    RAISE EXCEPTION 'Parent membership required' USING ERRCODE='42501';
  END IF;
  SELECT jsonb_build_object('children',COALESCE(jsonb_agg(jsonb_build_object(
    'academy_id',l.academy_id,'student_id',s.id,'full_name',s.full_name,'course',s.course,'status',s.status,'timezone',s.timezone,
    'schedules',COALESCE((SELECT jsonb_agg(jsonb_build_object('course',cs.course,'days',cs.class_days,'time',cs.class_time,'duration_minutes',cs.duration_minutes,'timezone',cs.schedule_timezone) ORDER BY cs.class_time) FROM public.class_schedules cs WHERE cs.academy_id=l.academy_id AND cs.student_id=s.id AND cs.active=true),'[]'::jsonb),
    'attendance',COALESCE((SELECT jsonb_agg(jsonb_build_object('status',a.status,'date',a.created_at)) FROM (SELECT status,created_at FROM public.attendance WHERE academy_id=l.academy_id AND student_id=s.id ORDER BY created_at DESC LIMIT 10) a),'[]'::jsonb),
    'payments',COALESCE((SELECT jsonb_agg(jsonb_build_object('amount',p.amount,'currency',p.currency,'method',p.method,'status',p.status,'payment_date',p.payment_date,'paid_at',p.paid_at,'course',p.course)) FROM (SELECT amount,currency,method,status,payment_date,paid_at,course FROM public.student_payments WHERE academy_id=l.academy_id AND student_id=s.id ORDER BY coalesce(paid_at,created_at) DESC LIMIT 10) p),'[]'::jsonb),
    'lessons',COALESCE((SELECT jsonb_agg(jsonb_build_object('date',x.class_date,'status',x.status,'lesson_name',x.lesson_name,'description',x.description,'performance',x.student_performance)) FROM (SELECT class_date,status,lesson_name,description,student_performance FROM public.teacher_class_sessions WHERE academy_id=l.academy_id AND student_id=s.id ORDER BY class_date DESC LIMIT 10) x),'[]'::jsonb)
  ) ORDER BY s.full_name),'[]'::jsonb)) INTO v_result
  FROM public.academy_parent_links l JOIN public.students s ON s.id=l.student_id AND s.academy_id=l.academy_id
  WHERE l.parent_user_id=v_uid AND public.has_academy_role(l.academy_id,ARRAY['parent']);
  RETURN COALESCE(v_result,jsonb_build_object('children','[]'::jsonb));
END;
$$;
REVOKE ALL ON FUNCTION public.get_parent_portal_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_parent_portal_overview() TO authenticated, service_role;
