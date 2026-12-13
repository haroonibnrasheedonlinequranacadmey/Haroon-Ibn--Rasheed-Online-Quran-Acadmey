create or replace function public.reschedule_teacher_class_session(p_session_id uuid,p_new_date date,p_note text default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare
 v_session public.teacher_class_sessions%rowtype; v_schedule public.class_schedules%rowtype;
 v_teacher public.teachers%rowtype; v_student public.students%rowtype;
 v_has_availability boolean; v_start timestamp; v_end timestamp; v_conflict boolean; v_old_date date;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_new_date is null or p_new_date<current_date then raise exception 'Choose a current or future class date'; end if;
 select * into v_session from public.teacher_class_sessions where id=p_session_id for update;
 if not found then raise exception 'Class session not found'; end if;
 if not public.has_academy_role(v_session.academy_id,array['owner','admin']::text[]) and not public.is_platform_super_admin() then
  raise exception 'Academy owner/admin permission required' using errcode='42501';
 end if;
 if v_session.status not in ('on_leave','cancelled','upcoming') then raise exception 'Only upcoming, cancelled or leave-affected sessions can be rescheduled'; end if;
 if p_new_date=v_session.class_date then raise exception 'Choose a different date'; end if;
 select * into v_schedule from public.class_schedules where id=v_session.schedule_id and academy_id=v_session.academy_id;
 if not found then raise exception 'Original recurring class schedule not found'; end if;
 select * into v_teacher from public.teachers where id=v_schedule.teacher_id and academy_id=v_session.academy_id;
 if not found then raise exception 'Teacher record not found for this class'; end if;
 select * into v_student from public.students where id=v_schedule.student_id and academy_id=v_session.academy_id;
 if not found then raise exception 'Student record not found for this class'; end if;
 if v_session.teacher_id is distinct from v_teacher.id and v_session.teacher_id is distinct from v_teacher.account_id then raise exception 'Session teacher link does not match its recurring schedule'; end if;
 if v_session.student_id is distinct from v_student.id and v_session.student_id is distinct from v_student.user_id and v_session.student_id is distinct from v_student.account_id then raise exception 'Session student link does not match its recurring schedule'; end if;
 if exists(select 1 from public.teacher_leaves tl where tl.academy_id=v_session.academy_id and tl.teacher_id=v_teacher.id and tl.status='approved' and p_new_date between tl.start_date and tl.end_date) then raise exception 'The teacher has approved leave on the selected date'; end if;
 if exists(select 1 from public.leaves l where l.academy_id=v_session.academy_id and l.teacher_id in (v_teacher.id,v_teacher.account_id) and l.status='approved' and p_new_date between coalesce(l.start_date,l.leave_date) and coalesce(l.end_date,l.leave_date,l.start_date)) then raise exception 'The teacher has an approved leave record on the selected date'; end if;
 if exists(select 1 from public.academy_holidays h where h.academy_id=v_session.academy_id and h.holiday_date=p_new_date and (h.teacher_id is null or h.teacher_id=v_teacher.id)) then raise exception 'The selected date is a teacher or academy holiday'; end if;
 if exists(select 1 from public.leaves l where l.academy_id=v_session.academy_id and l.status='approved' and l.student_id in (v_student.id,v_student.user_id,v_student.account_id) and p_new_date between coalesce(l.start_date,l.leave_date) and coalesce(l.end_date,l.leave_date,l.start_date)) then raise exception 'The student has approved leave on the selected date'; end if;
 select exists(select 1 from public.teacher_availability a where a.academy_id=v_session.academy_id and a.teacher_id=v_teacher.id and a.weekday=extract(dow from p_new_date)::smallint) into v_has_availability;
 if v_has_availability and not exists(select 1 from public.teacher_availability a where a.academy_id=v_session.academy_id and a.teacher_id=v_teacher.id and a.weekday=extract(dow from p_new_date)::smallint and a.is_open=true and v_schedule.class_time>=a.start_time and v_schedule.class_time+(v_schedule.duration_minutes*interval '1 minute')<=a.end_time) then raise exception 'Teacher is not available at the recurring class time on the selected weekday'; end if;
 v_start:=p_new_date+v_schedule.class_time; v_end:=v_start+(v_schedule.duration_minutes*interval '1 minute');
 select exists(select 1 from public.teacher_class_sessions other join public.class_schedules os on os.id=other.schedule_id where other.id<>v_session.id and other.academy_id=v_session.academy_id and other.class_date=p_new_date and (other.teacher_id=v_teacher.id or other.teacher_id=v_teacher.account_id) and other.status in ('upcoming','active','student_joined','late') and v_start<(p_new_date+os.class_time+(os.duration_minutes*interval '1 minute')) and v_end>(p_new_date+os.class_time)) into v_conflict;
 if v_conflict then raise exception 'Teacher already has another class during this time'; end if;
 select exists(select 1 from public.teacher_class_sessions other join public.class_schedules os on os.id=other.schedule_id where other.id<>v_session.id and other.academy_id=v_session.academy_id and other.class_date=p_new_date and (other.student_id=v_student.id or other.student_id=v_student.user_id or other.student_id=v_student.account_id) and other.status in ('upcoming','active','student_joined','late') and v_start<(p_new_date+os.class_time+(os.duration_minutes*interval '1 minute')) and v_end>(p_new_date+os.class_time)) into v_conflict;
 if v_conflict then raise exception 'Student already has another class during this time'; end if;
 v_old_date:=v_session.class_date;
 update public.teacher_class_sessions set original_class_date=coalesce(original_class_date,v_old_date),rescheduled_from=v_old_date,
  rescheduled_at=now(),rescheduled_by=auth.uid(),reschedule_note=nullif(trim(coalesce(p_note,'')),''),
  class_date=p_new_date,status='upcoming',status_note=null,updated_at=now() where id=p_session_id;
 return jsonb_build_object('success',true,'session_id',p_session_id,'original_date',v_old_date,'new_date',p_new_date,'status','upcoming');
end; $$;
revoke all on function public.reschedule_teacher_class_session(uuid,date,text) from public,anon;
grant execute on function public.reschedule_teacher_class_session(uuid,date,text) to authenticated;