drop policy if exists "Teachers can view their assigned students" on public.students;
create policy "Teachers can view their assigned students"
on public.students for select to authenticated
using (
 exists(
  select 1 from public.teachers t
  where t.academy_id=students.academy_id and t.active=true
   and (t.account_id=(select auth.uid()) or t.id=(select auth.uid()))
   and (
    t.id=students.teacher_id
    or exists(select 1 from public.class_schedules cs where cs.academy_id=students.academy_id
      and cs.teacher_id=t.id and cs.student_id=students.id and cs.active=true)
   )
 )
);