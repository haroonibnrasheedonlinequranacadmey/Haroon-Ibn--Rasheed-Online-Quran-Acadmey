create or replace function public.mark_student_class_joined(p_schedule_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_schedule public.class_schedules%rowtype;
  v_timezone text;
  v_class_date date;
  v_start_at timestamptz;
  v_end_at timestamptz;
  v_now timestamptz := statement_timestamp();
  v_session_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select *
    into v_schedule
    from public.class_schedules
   where id = p_schedule_id
     and student_id = v_uid
     and active = true;

  if not found then
    raise exception 'This class is not assigned to your student account';
  end if;

  v_timezone := coalesce(nullif(v_schedule.schedule_timezone, ''), 'Asia/Karachi');
  v_class_date := (v_now at time zone v_timezone)::date;

  if not exists (
    select 1
      from unnest(coalesce(v_schedule.class_days, array[]::text[])) as d(day_name)
     where lower(trim(d.day_name)) in (
       lower(to_char(v_class_date, 'FMDay')),
       lower(to_char(v_class_date, 'Dy'))
     )
  ) then
    raise exception 'This class is not scheduled for today';
  end if;

  v_start_at := (v_class_date + v_schedule.class_time) at time zone v_timezone;
  v_end_at := v_start_at + make_interval(mins => greatest(coalesce(v_schedule.duration_minutes, 30), 1));

  if v_now < v_start_at - interval '5 minutes' or v_now >= v_end_at then
    raise exception 'Class joining is only available from 5 minutes before the scheduled start until the class end time';
  end if;

  update public.teacher_class_sessions
     set status = 'student_joined',
         student_joined_at = coalesce(student_joined_at, v_now),
         started_at = coalesce(started_at, v_now),
         updated_at = v_now
   where schedule_id = p_schedule_id
     and teacher_id = v_schedule.teacher_id
     and student_id = v_uid
     and academy_id is not distinct from v_schedule.academy_id
     and class_date = v_class_date
     and status in ('active', 'student_joined')
  returning id into v_session_id;

  if v_session_id is null then
    raise exception 'Your teacher has not activated this class yet. Please wait for your teacher to activate it.';
  end if;

  return jsonb_build_object(
    'success', true,
    'schedule_id', p_schedule_id,
    'session_id', v_session_id,
    'status', 'student_joined',
    'student_joined_at', v_now
  );
end;
$function$;

revoke all on function public.mark_student_class_joined(uuid) from public;
revoke all on function public.mark_student_class_joined(uuid) from anon;
grant execute on function public.mark_student_class_joined(uuid) to authenticated;
