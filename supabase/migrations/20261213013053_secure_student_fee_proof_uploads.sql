DROP POLICY IF EXISTS "Students can view own record" ON public.students;
CREATE POLICY "Students can view own record" ON public.students FOR SELECT TO authenticated
USING (coalesce(user_id,account_id)=(select auth.uid()));
DROP POLICY IF EXISTS "student can update own profile" ON public.students;
CREATE POLICY "student can update own profile" ON public.students FOR UPDATE TO authenticated
USING (coalesce(user_id,account_id)=(select auth.uid()))
WITH CHECK (coalesce(user_id,account_id)=(select auth.uid()));

DROP POLICY IF EXISTS "student can view own attendance" ON public.attendance;
CREATE POLICY "student can view own attendance" ON public.attendance FOR SELECT TO authenticated
USING (EXISTS(SELECT 1 FROM public.students s WHERE s.id=attendance.student_id AND s.academy_id=attendance.academy_id AND coalesce(s.user_id,s.account_id)=(select auth.uid())));
DROP POLICY IF EXISTS "student can view own certificates" ON public.certificates;
CREATE POLICY "student can view own certificates" ON public.certificates FOR SELECT TO authenticated
USING (EXISTS(SELECT 1 FROM public.students s WHERE s.id=certificates.student_id AND s.academy_id=certificates.academy_id AND coalesce(s.user_id,s.account_id)=(select auth.uid())));
DROP POLICY IF EXISTS "Students can view own class schedules" ON public.class_schedules;
CREATE POLICY "Students can view own class schedules" ON public.class_schedules FOR SELECT TO authenticated
USING (EXISTS(SELECT 1 FROM public.students s WHERE s.id=class_schedules.student_id AND s.academy_id=class_schedules.academy_id AND coalesce(s.user_id,s.account_id)=(select auth.uid())));
DROP POLICY IF EXISTS "student can view own leaves" ON public.leaves;
CREATE POLICY "student can view own leaves" ON public.leaves FOR SELECT TO authenticated
USING (EXISTS(SELECT 1 FROM public.students s WHERE s.id=leaves.student_id AND s.academy_id=leaves.academy_id AND coalesce(s.user_id,s.account_id)=(select auth.uid())));
DROP POLICY IF EXISTS "student can view own enrollments" ON public.student_enrollments;
CREATE POLICY "student can view own enrollments" ON public.student_enrollments FOR SELECT TO authenticated
USING (EXISTS(SELECT 1 FROM public.students s WHERE s.id=student_enrollments.student_id AND s.academy_id=student_enrollments.academy_id AND coalesce(s.user_id,s.account_id)=(select auth.uid())));

DROP POLICY IF EXISTS "student can view own payments" ON public.student_payments;
CREATE POLICY "student can view own payments" ON public.student_payments FOR SELECT TO authenticated
USING (student_id=(select auth.uid()) AND EXISTS(SELECT 1 FROM public.students s WHERE s.academy_id=student_payments.academy_id AND coalesce(s.user_id,s.account_id)=(select auth.uid())));
DROP POLICY IF EXISTS student_submit_own_payment ON public.student_payments;
CREATE POLICY student_submit_own_payment ON public.student_payments FOR INSERT TO authenticated
WITH CHECK (
  student_id=(select auth.uid()) AND academy_id IS NOT NULL
  AND amount IS NOT NULL AND amount>0 AND status='pending'
  AND paid_at IS NULL AND admin_notes IS NULL AND proof_url IS NOT NULL
  AND EXISTS(SELECT 1 FROM public.students s WHERE s.academy_id=student_payments.academy_id
    AND coalesce(s.user_id,s.account_id)=(select auth.uid())
    AND proof_url LIKE student_payments.academy_id::text||'/'||s.id::text||'/%')
);
GRANT INSERT ON public.student_payments TO authenticated;

CREATE OR REPLACE FUNCTION public.can_access_academy_private_file(p_academy_id uuid,p_record_id text)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_temp
AS $$
DECLARE v_uid uuid:=auth.uid();
BEGIN
  IF v_uid IS NULL OR p_academy_id IS NULL OR coalesce(p_record_id,'')='' THEN RETURN false; END IF;
  IF public.is_platform_super_admin() THEN RETURN true; END IF;
  IF public.has_academy_role(p_academy_id,ARRAY['owner','admin']) THEN RETURN true; END IF;
  IF public.has_academy_role(p_academy_id,ARRAY['student'])
     AND EXISTS(SELECT 1 FROM public.students s WHERE s.academy_id=p_academy_id AND s.id::text=p_record_id AND coalesce(s.user_id,s.account_id)=v_uid) THEN RETURN true; END IF;
  IF public.has_academy_role(p_academy_id,ARRAY['teacher'])
     AND EXISTS(SELECT 1 FROM public.teachers t WHERE t.academy_id=p_academy_id AND t.id::text=p_record_id AND t.account_id=v_uid) THEN RETURN true; END IF;
  IF public.has_academy_role(p_academy_id,ARRAY['parent'])
     AND EXISTS(SELECT 1 FROM public.academy_parent_links l WHERE l.academy_id=p_academy_id AND l.student_id::text=p_record_id AND l.parent_user_id=v_uid) THEN RETURN true; END IF;
  RETURN false;
END;
$$;
REVOKE ALL ON FUNCTION public.can_access_academy_private_file(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.can_access_academy_private_file(uuid,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_parent_portal_overview()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp
AS $$
DECLARE v_uid uuid:=auth.uid(); v_result jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.academy_parent_links l WHERE l.parent_user_id=v_uid AND public.has_academy_role(l.academy_id,ARRAY['parent'])) THEN RAISE EXCEPTION 'Parent membership required' USING ERRCODE='42501'; END IF;
  SELECT jsonb_build_object('children',coalesce(jsonb_agg(jsonb_build_object(
    'academy_id',l.academy_id,'student_id',s.id,'full_name',s.full_name,'course',s.course,'status',s.status,'timezone',s.timezone,
    'schedules',coalesce((SELECT jsonb_agg(jsonb_build_object('course',cs.course,'days',cs.class_days,'time',cs.class_time,'duration_minutes',cs.duration_minutes,'timezone',cs.schedule_timezone) ORDER BY cs.class_time) FROM public.class_schedules cs WHERE cs.academy_id=l.academy_id AND cs.student_id=s.id AND cs.active=true),'[]'::jsonb),
    'attendance',coalesce((SELECT jsonb_agg(jsonb_build_object('status',a.status,'date',a.created_at)) FROM (SELECT status,created_at FROM public.attendance WHERE academy_id=l.academy_id AND student_id=s.id ORDER BY created_at DESC LIMIT 10) a),'[]'::jsonb),
    'payments',coalesce((SELECT jsonb_agg(jsonb_build_object('amount',p.amount,'currency',p.currency,'method',p.method,'status',p.status,'payment_date',p.payment_date,'paid_at',p.paid_at,'course',p.course)) FROM (SELECT amount,currency,method,status,payment_date,paid_at,course FROM public.student_payments WHERE academy_id=l.academy_id AND student_id=coalesce(s.user_id,s.account_id) ORDER BY coalesce(paid_at,created_at) DESC LIMIT 10) p),'[]'::jsonb),
    'lessons',coalesce((SELECT jsonb_agg(jsonb_build_object('date',x.class_date,'status',x.status,'lesson_name',x.lesson_name,'description',x.description,'performance',x.student_performance)) FROM (SELECT class_date,status,lesson_name,description,student_performance FROM public.teacher_class_sessions WHERE academy_id=l.academy_id AND student_id=s.id ORDER BY class_date DESC LIMIT 10) x),'[]'::jsonb)
  ) ORDER BY s.full_name),'[]'::jsonb)) INTO v_result
  FROM public.academy_parent_links l JOIN public.students s ON s.id=l.student_id AND s.academy_id=l.academy_id
  WHERE l.parent_user_id=v_uid AND public.has_academy_role(l.academy_id,ARRAY['parent']);
  RETURN coalesce(v_result,jsonb_build_object('children','[]'::jsonb));
END;
$$;
REVOKE ALL ON FUNCTION public.get_parent_portal_overview() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_parent_portal_overview() TO authenticated,service_role;
