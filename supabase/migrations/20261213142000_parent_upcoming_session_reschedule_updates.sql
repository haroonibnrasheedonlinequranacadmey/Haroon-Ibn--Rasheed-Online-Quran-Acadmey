create or replace function public.get_parent_portal_overview()
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_uid uuid:=auth.uid(); v_result jsonb;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if not exists(select 1 from public.academy_parent_links l where l.parent_user_id=v_uid and public.has_academy_role(l.academy_id,array['parent']::text[])) then
  raise exception 'Parent membership required' using errcode='42501';
 end if;
 select jsonb_build_object('children',coalesce(jsonb_agg(jsonb_build_object(
  'academy_id',l.academy_id,'student_id',s.id,'full_name',s.full_name,'course',s.course,'status',s.status,'timezone',s.timezone,
  'schedules',coalesce((select jsonb_agg(jsonb_build_object('course',cs.course,'days',cs.class_days,'time',cs.class_time,'duration_minutes',cs.duration_minutes,'timezone',cs.schedule_timezone) order by cs.class_time)
   from public.class_schedules cs where cs.academy_id=l.academy_id and cs.student_id=s.id and cs.active=true),'[]'::jsonb),
  'upcoming_sessions',coalesce((select jsonb_agg(jsonb_build_object('date',x.class_date,'status',x.status,'course',x.course,'class_time',x.class_time,
   'duration_minutes',x.duration_minutes,'timezone',x.session_timezone,'rescheduled_from',x.rescheduled_from,'reschedule_note',x.reschedule_note,'status_note',x.status_note)
   order by x.class_date) from (select tcs.class_date,tcs.status,cs.course,cs.class_time,cs.duration_minutes,tcs.session_timezone,tcs.rescheduled_from,tcs.reschedule_note,tcs.status_note
    from public.teacher_class_sessions tcs join public.class_schedules cs on cs.id=tcs.schedule_id
    where tcs.academy_id=l.academy_id and tcs.student_id in (s.id,s.user_id,s.account_id)
     and tcs.class_date>=current_date and tcs.status in ('upcoming','on_leave','cancelled') order by tcs.class_date asc limit 10) x),'[]'::jsonb),
  'attendance',coalesce((select jsonb_agg(jsonb_build_object('status',x.status,'date',x.created_at))
   from (select status,created_at from public.attendance where academy_id=l.academy_id and student_id in (s.id,s.user_id,s.account_id) order by created_at desc limit 10) x),'[]'::jsonb),
  'payments',coalesce((select jsonb_agg(jsonb_build_object('amount',x.amount,'currency',x.currency,'method',x.method,'status',x.status,'payment_date',x.payment_date,'paid_at',x.paid_at,'course',x.course))
   from (select amount,currency,method,status,payment_date,paid_at,course from public.student_payments where academy_id=l.academy_id and student_id in (s.id,s.user_id,s.account_id) order by coalesce(paid_at,created_at) desc limit 10) x),'[]'::jsonb),
  'invoices',coalesce((select jsonb_agg(jsonb_build_object('billing_period',i.billing_period,'due_date',i.due_date,'amount',i.amount,'paid_amount',i.paid_amount,'balance',greatest(i.amount-i.paid_amount,0),'currency',i.currency,'status',i.status) order by i.billing_period desc)
   from public.academy_student_invoices i where i.academy_id=l.academy_id and i.student_id=s.id and i.status<>'void'),'[]'::jsonb),
  'lessons',coalesce((select jsonb_agg(jsonb_build_object('date',x.class_date,'status',x.status,'lesson_name',x.lesson_name,'description',x.description,'performance',x.student_performance))
   from (select class_date,status,lesson_name,description,student_performance from public.teacher_class_sessions where academy_id=l.academy_id and student_id in (s.id,s.user_id,s.account_id) order by class_date desc limit 10) x),'[]'::jsonb)
 ) order by s.full_name),'[]'::jsonb))
 into v_result from public.academy_parent_links l join public.students s on s.id=l.student_id and s.academy_id=l.academy_id
 where l.parent_user_id=v_uid and l.consent_status='approved' and public.has_academy_role(l.academy_id,array['parent']::text[]);
 return coalesce(v_result,jsonb_build_object('children','[]'::jsonb));
end; $$;
revoke all on function public.get_parent_portal_overview() from public,anon;
grant execute on function public.get_parent_portal_overview() to authenticated;