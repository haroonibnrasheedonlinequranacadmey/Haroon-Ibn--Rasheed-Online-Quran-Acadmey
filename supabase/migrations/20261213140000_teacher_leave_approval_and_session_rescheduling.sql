alter table public.teacher_class_sessions
 add column if not exists original_class_date date,
 add column if not exists rescheduled_from date,
 add column if not exists rescheduled_at timestamptz,
 add column if not exists rescheduled_by uuid references public.profiles(id) on delete set null,
 add column if not exists reschedule_note text,
 add column if not exists status_note text;
create index if not exists idx_teacher_sessions_academy_status_date on public.teacher_class_sessions(academy_id,status,class_date);
create index if not exists idx_teacher_leaves_academy_status_dates on public.teacher_leaves(academy_id,status,start_date,end_date);
create index if not exists idx_leaves_academy_status_dates on public.leaves(academy_id,status,start_date,end_date);

create or replace function public.review_teacher_leave_request(p_leave_id uuid,p_status text,p_admin_note text default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare v_leave public.teacher_leaves%rowtype; v_teacher public.teachers%rowtype; v_affected integer:=0;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_status not in ('approved','rejected') then raise exception 'Leave status must be approved or rejected'; end if;
 select * into v_leave from public.teacher_leaves where id=p_leave_id for update;
 if not found then raise exception 'Teacher leave request not found'; end if;
 if not public.has_academy_role(v_leave.academy_id,array['owner','admin']::text[]) and not public.is_platform_super_admin() then
  raise exception 'Academy owner/admin permission required' using errcode='42501';
 end if;
 if v_leave.status<>'pending' then raise exception 'Only pending leave requests can be reviewed'; end if;
 select * into v_teacher from public.teachers where id=v_leave.teacher_id and academy_id=v_leave.academy_id;
 if not found then raise exception 'Teacher record not found for this academy'; end if;
 update public.teacher_leaves set status=p_status,approved_by=auth.uid(),approved_at=now(),
  admin_note=nullif(trim(coalesce(p_admin_note,'')),'') where id=p_leave_id;
 if p_status='approved' then
  update public.teacher_class_sessions set status='on_leave',
   status_note='Approved teacher leave: '||coalesce(v_leave.reason,'Leave request'),updated_at=now()
  where academy_id=v_leave.academy_id and teacher_id in (v_teacher.id,v_teacher.account_id)
   and class_date between v_leave.start_date and v_leave.end_date and status='upcoming';
  get diagnostics v_affected=row_count;
 end if;
 return jsonb_build_object('success',true,'status',p_status,'affected_sessions',v_affected);
end; $$;
revoke all on function public.review_teacher_leave_request(uuid,text,text) from public,anon;
grant execute on function public.review_teacher_leave_request(uuid,text,text) to authenticated;

create or replace function public.review_academy_leave_request(p_leave_id uuid,p_status text,p_admin_note text default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare v_leave public.leaves%rowtype; v_academy_id uuid; v_start date; v_end date;
 v_student public.students%rowtype; v_teacher public.teachers%rowtype; v_affected integer:=0;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_status not in ('approved','rejected') then raise exception 'Leave status must be approved or rejected'; end if;
 select * into v_leave from public.leaves where id=p_leave_id for update;
 if not found then raise exception 'Leave record not found'; end if;
 v_start:=coalesce(v_leave.start_date,v_leave.leave_date);
 v_end:=coalesce(v_leave.end_date,v_leave.leave_date,v_leave.start_date);
 if v_start is null or v_end is null or v_end<v_start then raise exception 'Leave record has an invalid date range'; end if;
 v_academy_id:=v_leave.academy_id;
 if v_academy_id is null and v_leave.student_id is not null then
  select academy_id into v_academy_id from public.students where id=v_leave.student_id or user_id=v_leave.student_id or account_id=v_leave.student_id limit 1;
 end if;
 if v_academy_id is null and v_leave.teacher_id is not null then
  select academy_id into v_academy_id from public.teachers where id=v_leave.teacher_id or account_id=v_leave.teacher_id limit 1;
 end if;
 if v_academy_id is null then raise exception 'Leave record is not linked to an academy'; end if;
 if not public.has_academy_role(v_academy_id,array['owner','admin']::text[]) and not public.is_platform_super_admin() then
  raise exception 'Academy owner/admin permission required' using errcode='42501';
 end if;
 if v_leave.status<>'pending' then raise exception 'Only pending leave requests can be reviewed'; end if;
 update public.leaves set academy_id=v_academy_id,status=p_status,approved_by=auth.uid(),approved_at=now(),updated_at=now() where id=p_leave_id;
 if p_status='approved' and v_leave.student_id is not null then
  select * into v_student from public.students where academy_id=v_academy_id and
   (id=v_leave.student_id or user_id=v_leave.student_id or account_id=v_leave.student_id) limit 1;
  if not found then raise exception 'Student record not found for this leave'; end if;
  update public.teacher_class_sessions set status='on_leave',status_note='Approved student leave: '||coalesce(v_leave.reason,'Leave request'),updated_at=now()
  where academy_id=v_academy_id and student_id in (v_student.id,v_student.user_id,v_student.account_id)
   and class_date between v_start and v_end and status='upcoming';
  get diagnostics v_affected=row_count;
 elsif p_status='approved' and v_leave.teacher_id is not null then
  select * into v_teacher from public.teachers where academy_id=v_academy_id and (id=v_leave.teacher_id or account_id=v_leave.teacher_id) limit 1;
  if not found then raise exception 'Teacher record not found for this leave'; end if;
  update public.teacher_class_sessions set status='on_leave',status_note='Approved teacher leave: '||coalesce(v_leave.reason,'Leave request'),updated_at=now()
  where academy_id=v_academy_id and teacher_id in (v_teacher.id,v_teacher.account_id)
   and class_date between v_start and v_end and status='upcoming';
  get diagnostics v_affected=row_count;
 end if;
 return jsonb_build_object('success',true,'status',p_status,'affected_sessions',v_affected);
end; $$;
revoke all on function public.review_academy_leave_request(uuid,text,text) from public,anon;
grant execute on function public.review_academy_leave_request(uuid,text,text) to authenticated;