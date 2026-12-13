-- Align teacher access with the actual foreign-key model:
-- class_schedules and teacher_class_sessions store teachers.id, while login
-- sessions use auth.uid() and may be linked through teachers.account_id.
drop policy if exists tenant_member_scope on public.class_schedules;
create policy tenant_member_scope
  on public.class_schedules as restrictive for all to authenticated
  using (
    is_platform_super_admin()
    or has_academy_role(academy_id, null::text[])
    or exists (
      select 1 from public.teachers t
      where t.id = class_schedules.teacher_id
        and t.academy_id = class_schedules.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  )
  with check (
    is_platform_super_admin()
    or has_academy_role(academy_id, null::text[])
    or exists (
      select 1 from public.teachers t
      where t.id = class_schedules.teacher_id
        and t.academy_id = class_schedules.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );

drop policy if exists "Teachers can view own class schedules" on public.class_schedules;
create policy "Teachers can view own class schedules"
  on public.class_schedules for select to authenticated
  using (
    exists (
      select 1 from public.teachers t
      where t.id = class_schedules.teacher_id
        and t.academy_id = class_schedules.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );

drop policy if exists tenant_member_scope on public.teacher_class_sessions;
create policy tenant_member_scope
  on public.teacher_class_sessions as restrictive for all to authenticated
  using (
    is_platform_super_admin()
    or has_academy_role(academy_id, null::text[])
    or exists (
      select 1 from public.teachers t
      where t.id = teacher_class_sessions.teacher_id
        and t.academy_id = teacher_class_sessions.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  )
  with check (
    is_platform_super_admin()
    or has_academy_role(academy_id, null::text[])
    or exists (
      select 1 from public.teachers t
      where t.id = teacher_class_sessions.teacher_id
        and t.academy_id = teacher_class_sessions.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );

drop policy if exists "Teachers can view own sessions" on public.teacher_class_sessions;
create policy "Teachers can view own sessions"
  on public.teacher_class_sessions for select to authenticated
  using (
    exists (
      select 1 from public.teachers t
      where t.id = teacher_class_sessions.teacher_id
        and t.academy_id = teacher_class_sessions.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );

drop policy if exists "Teachers can create own sessions" on public.teacher_class_sessions;
create policy "Teachers can create own sessions"
  on public.teacher_class_sessions for insert to authenticated
  with check (
    exists (
      select 1 from public.teachers t
      where t.id = teacher_class_sessions.teacher_id
        and t.academy_id = teacher_class_sessions.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );

drop policy if exists "Teachers can update own sessions" on public.teacher_class_sessions;
create policy "Teachers can update own sessions"
  on public.teacher_class_sessions for update to authenticated
  using (
    exists (
      select 1 from public.teachers t
      where t.id = teacher_class_sessions.teacher_id
        and t.academy_id = teacher_class_sessions.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  )
  with check (
    exists (
      select 1 from public.teachers t
      where t.id = teacher_class_sessions.teacher_id
        and t.academy_id = teacher_class_sessions.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );