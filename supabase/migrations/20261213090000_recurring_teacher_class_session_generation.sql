-- Internal generator used by daily pg_cron and an owner/admin-only RPC.
-- Generates upcoming dated sessions from active recurring class_schedules.
create or replace function public.generate_teacher_class_sessions_internal(
  p_start_date date,
  p_end_date date,
  p_academy_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_inserted integer := 0;
begin
  if p_start_date is null or p_end_date is null or p_end_date < p_start_date then
    raise exception 'Invalid class-session generation date range';
  end if;
  if p_end_date - p_start_date > 90 then
    raise exception 'Class-session generation is limited to 90 days per run';
  end if;

  insert into public.teacher_class_sessions
    (schedule_id, teacher_id, student_id, class_date, status, session_timezone, academy_id)
  select s.id, s.teacher_id, s.student_id, d.class_date, 'upcoming',
         coalesce(nullif(s.schedule_timezone, ''), 'Asia/Karachi'), s.academy_id
  from public.class_schedules s
  cross join lateral generate_series(p_start_date, p_end_date, interval '1 day') as g(day_value)
  cross join lateral (
    select g.day_value::date as class_date,
      case extract(dow from g.day_value)::integer
        when 0 then 'Sunday' when 1 then 'Monday' when 2 then 'Tuesday'
        when 3 then 'Wednesday' when 4 then 'Thursday'
        when 5 then 'Friday' when 6 then 'Saturday' end as day_name
  ) d
  where s.active = true
    and (p_academy_id is null or s.academy_id = p_academy_id)
    and exists (
      select 1 from unnest(s.class_days) as scheduled_day(day_name)
      where lower(trim(scheduled_day.day_name)) = lower(d.day_name)
    )
    and not exists (
      select 1 from public.academy_holidays h
      where h.academy_id = s.academy_id and h.holiday_date = d.class_date
        and (h.teacher_id is null or h.teacher_id = s.teacher_id)
    )
    and not exists (
      select 1 from public.teacher_leaves tl
      where tl.academy_id = s.academy_id and tl.teacher_id = s.teacher_id
        and tl.status = 'approved' and tl.start_date <= d.class_date
        and tl.end_date >= d.class_date
    )
    and not exists (
      select 1 from public.leaves l
      where l.academy_id = s.academy_id and l.student_id = s.student_id
        and l.status = 'approved'
        and coalesce(l.start_date, l.leave_date) <= d.class_date
        and coalesce(l.end_date, l.leave_date) >= d.class_date
    )
  on conflict (schedule_id, class_date) do nothing;

  get diagnostics v_inserted = row_count;
  return v_inserted;
end;
$$;

revoke all on function public.generate_teacher_class_sessions_internal(date,date,uuid)
  from public, anon, authenticated;
grant execute on function public.generate_teacher_class_sessions_internal(date,date,uuid)
  to service_role;

create or replace function public.generate_teacher_class_sessions(
  p_start_date date default current_date - 1,
  p_end_date date default current_date + 30,
  p_academy_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  if auth.uid() is null or p_academy_id is null then
    raise exception 'An authenticated academy owner/admin and academy ID are required'
      using errcode = '42501';
  end if;
  if not public.is_platform_super_admin()
     and not public.has_academy_role(p_academy_id, array['owner','admin']::text[]) then
    raise exception 'Only academy owners/admins can generate class sessions'
      using errcode = '42501';
  end if;
  return public.generate_teacher_class_sessions_internal(p_start_date, p_end_date, p_academy_id);
end;
$$;

revoke all on function public.generate_teacher_class_sessions(date,date,uuid) from public, anon;
grant execute on function public.generate_teacher_class_sessions(date,date,uuid) to authenticated;

do $$
declare v_job record;
begin
  for v_job in select jobid from cron.job
    where jobname = 'academy-recurring-class-sessions-daily'
  loop
    perform cron.unschedule(v_job.jobid);
  end loop;
  perform cron.schedule(
    'academy-recurring-class-sessions-daily',
    '30 0 * * *',
    'select public.generate_teacher_class_sessions_internal(current_date - 1, current_date + 30, null);'
  );
end;
$$;
