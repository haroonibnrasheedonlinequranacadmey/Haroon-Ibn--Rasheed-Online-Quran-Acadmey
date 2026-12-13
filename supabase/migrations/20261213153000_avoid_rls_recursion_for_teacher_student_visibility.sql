create or replace function public.teacher_can_view_scheduled_student(p_academy_id uuid,p_student_id uuid)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select auth.uid() is not null
  and public.has_academy_role(p_academy_id,array['teacher']::text[])
  and exists(select 1 from public.teachers t join public.class_schedules cs
   on cs.teacher_id=t.id and cs.academy_id=t.academy_id
   where t.academy_id=p_academy_id and t.active=true
    and (t.account_id=auth.uid() or t.id=auth.uid())
    and cs.student_id=p_student_id and cs.active=true);
$$;
revoke all on function public.teacher_can_view_scheduled_student(uuid,uuid) from public,anon;
grant execute on function public.teacher_can_view_scheduled_student(uuid,uuid) to authenticated;
drop policy if exists "Teachers can view their assigned students" on public.students;
create policy "Teachers can view their assigned students"
on public.students for select to authenticated
using (
 public.has_academy_role(academy_id,array['teacher']::text[])
 and (
  exists(select 1 from public.teachers t where t.id=students.teacher_id and t.academy_id=students.academy_id
   and t.active=true and (t.account_id=(select auth.uid()) or t.id=(select auth.uid())))
  or public.teacher_can_view_scheduled_student(students.academy_id,students.id)
 )
);