-- Let a linked teacher access only their own teacher_leaves row even if
-- an older account has not yet received an academy_members row. The
-- table-specific permissive policies still restrict teacher access to
-- their own linked teacher profile; owners/admins retain tenant-wide access.
drop policy if exists tenant_member_scope on public.teacher_leaves;
create policy tenant_member_scope
  on public.teacher_leaves
  as restrictive
  for all
  to authenticated
  using (
    is_platform_super_admin()
    or has_academy_role(academy_id, null::text[])
    or exists (
      select 1
      from public.teachers t
      where t.id = teacher_leaves.teacher_id
        and t.academy_id = teacher_leaves.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  )
  with check (
    is_platform_super_admin()
    or has_academy_role(academy_id, null::text[])
    or exists (
      select 1
      from public.teachers t
      where t.id = teacher_leaves.teacher_id
        and t.academy_id = teacher_leaves.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );