alter table public.teacher_class_sessions
  add column if not exists original_class_time time,
  add column if not exists rescheduled_class_time time;

create index if not exists idx_teacher_sessions_shifted_today
  on public.teacher_class_sessions (academy_id, class_date, rescheduled_at)
  where rescheduled_class_time is not null;

create or replace function public.teacher_shift_today_class(
  p_schedule_id uuid, p_class_date date, p_new_time time, p_note text default null
)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, public, pg_temp as $$
declare
  v_uid uuid := auth.uid();
  v_schedule public.class_schedules%rowtype;
  v_session public.teacher_class_sessions%rowtype;
  v_teacher public.teachers%rowtype;
  v_old_time time;
  v_end time;
  v_conflict boolean;
begin
  if v_uid is null then raise exception 'Teacher login required' using errcode='28000'; end if;
  if p_schedule_id is null or p_class_date is null or p_new_time is null then
    raise exception 'Schedule, class date and new time are required';
  end if;
  select * into v_schedule from public.class_schedules
   where id=p_schedule_id and active=true for share;
  if not found then raise exception 'Active recurring class not found'; end if;
  select * into v_teacher from public.teachers
   where id=v_schedule.teacher_id and academy_id=v_schedule.academy_id
     and (account_id=v_uid or id=v_uid) and active=true;
  if not found then
    raise exception 'Only the assigned active teacher can shift this class' using errcode='42501';
  end if;
  if p_class_date <> (now() at time zone coalesce(nullif(v_schedule.schedule_timezone,''),'Asia/Karachi'))::date then
    raise exception 'Only today''s class can be shifted with this action';
  end if;
  if p_new_time=v_schedule.class_time then raise exception 'Choose a different time from the regular class time'; end if;
  v_old_time:=v_schedule.class_time;
  v_end:=p_new_time+make_interval(mins=>v_schedule.duration_minutes);
  select * into v_session from public.teacher_class_sessions
   where schedule_id=p_schedule_id and class_date=p_class_date for update;
  if found and v_session.status not in ('upcoming','late','on_leave') then
    raise exception 'A class that has already started or finished cannot be shifted';
  end if;
  select exists(
    select 1 from public.teacher_class_sessions other
    join public.class_schedules os on os.id=other.schedule_id
    where other.academy_id=v_schedule.academy_id and other.class_date=p_class_date
      and other.schedule_id<>p_schedule_id
      and other.status in ('upcoming','late','active','student_joined')
      and (other.teacher_id in (v_teacher.id,v_teacher.account_id) or other.student_id=v_schedule.student_id)
      and p_new_time < coalesce(other.rescheduled_class_time,os.class_time)+make_interval(mins=>os.duration_minutes)
      and v_end > coalesce(other.rescheduled_class_time,os.class_time)
  ) into v_conflict;
  if v_conflict then raise exception 'Teacher or student already has another class during the selected time'; end if;
  if v_session.id is null then
    insert into public.teacher_class_sessions(
      schedule_id,teacher_id,student_id,class_date,status,session_timezone,academy_id,
      original_class_time,rescheduled_class_time,rescheduled_at,rescheduled_by,reschedule_note,status_note
    ) values(
      p_schedule_id,v_schedule.teacher_id,v_schedule.student_id,p_class_date,'upcoming',
      coalesce(nullif(v_schedule.schedule_timezone,''),'Asia/Karachi'),v_schedule.academy_id,
      v_old_time,p_new_time,now(),v_uid,nullif(trim(coalesce(p_note,'')),''),
      'SHIFTED TODAY: regular time '||to_char(v_old_time,'HH12:MI AM')||
      ' moved to '||to_char(p_new_time,'HH12:MI AM')||'. Recurring schedule unchanged.'
    ) returning * into v_session;
  else
    update public.teacher_class_sessions set
      original_class_time=coalesce(original_class_time,v_old_time),
      rescheduled_class_time=p_new_time,rescheduled_at=now(),rescheduled_by=v_uid,
      reschedule_note=nullif(trim(coalesce(p_note,'')),''),
      status_note='SHIFTED TODAY: regular time '||to_char(v_old_time,'HH12:MI AM')||
       ' moved to '||to_char(p_new_time,'HH12:MI AM')||'. Recurring schedule unchanged.',
      updated_at=now()
    where id=v_session.id returning * into v_session;
  end if;
  return jsonb_build_object('success',true,'session_id',v_session.id,'schedule_id',p_schedule_id,
    'class_date',p_class_date,'regular_time',v_old_time,'shifted_time',p_new_time,
    'status','shifted_today','recurring_schedule_unchanged',true);
end;
$$;
revoke all on function public.teacher_shift_today_class(uuid,date,time,text) from public,anon;
grant execute on function public.teacher_shift_today_class(uuid,date,time,text) to authenticated;
