-- Allow teachers to record student absence and leave in the existing
-- attendance history, while keeping the recurring timetable untouched.

do $$
declare
  v_constraint record;
begin
  for v_constraint in
    select conname
    from pg_constraint
    where conrelid='public.attendance'::regclass
      and contype='c'
      and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.attendance drop constraint %I',v_constraint.conname);
  end loop;
end $$;

alter table public.attendance
  add constraint attendance_status_supported_check
  check (status in ('present','absent','late','on_leave'));

drop policy if exists teacher_record_student_attendance on public.attendance;
create policy teacher_record_student_attendance
on public.attendance
for insert to authenticated
with check (
  exists (
    select 1
    from public.class_schedules cs
    join public.teachers t
      on t.academy_id=cs.academy_id
     and (cs.teacher_id=t.id or cs.teacher_id=t.account_id)
    where cs.id=attendance.schedule_id
      and cs.student_id=attendance.student_id
      and cs.academy_id=attendance.academy_id
      and (t.id=(select auth.uid()) or t.account_id=(select auth.uid()))
      and t.active=true
  )
);

drop policy if exists teacher_update_student_attendance on public.attendance;
create policy teacher_update_student_attendance
on public.attendance
for update to authenticated
using (
  exists (
    select 1
    from public.class_schedules cs
    join public.teachers t
      on t.academy_id=cs.academy_id
     and (cs.teacher_id=t.id or cs.teacher_id=t.account_id)
    where cs.id=attendance.schedule_id
      and cs.student_id=attendance.student_id
      and cs.academy_id=attendance.academy_id
      and (t.id=(select auth.uid()) or t.account_id=(select auth.uid()))
      and t.active=true
  )
)
with check (
  exists (
    select 1
    from public.class_schedules cs
    join public.teachers t
      on t.academy_id=cs.academy_id
     and (cs.teacher_id=t.id or cs.teacher_id=t.account_id)
    where cs.id=attendance.schedule_id
      and cs.student_id=attendance.student_id
      and cs.academy_id=attendance.academy_id
      and (t.id=(select auth.uid()) or t.account_id=(select auth.uid()))
      and t.active=true
  )
);
