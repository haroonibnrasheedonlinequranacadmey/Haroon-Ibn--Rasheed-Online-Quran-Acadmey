drop policy if exists "Students can view own sessions" on public.teacher_class_sessions;
create policy "Students can view own sessions"
on public.teacher_class_sessions for select to authenticated
using (student_id=(select auth.uid()));