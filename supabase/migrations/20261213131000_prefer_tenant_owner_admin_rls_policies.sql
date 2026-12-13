-- Remove legacy profile-role admin policies from tenant tables. Tenant owner/admin
-- policies and restrictive tenant scope are the authoritative access path.
do $$
declare r record;
begin
 for r in
  select p.tablename,p.policyname
  from pg_policies p
  where p.schemaname='public'
    and p.permissive='PERMISSIVE'
    and p.roles::text='{authenticated}'
    and (p.qual='is_admin()' or p.with_check='is_admin()')
    and exists(select 1 from pg_policies t where t.schemaname='public' and t.tablename=p.tablename
      and t.policyname='tenant_member_scope' and t.permissive='RESTRICTIVE')
    and exists(select 1 from pg_policies a where a.schemaname='public' and a.tablename=p.tablename
      and a.policyname='tenant_owner_admin_manage' and a.permissive='PERMISSIVE')
 loop
  execute format('drop policy %I on public.%I',r.policyname,r.tablename);
 end loop;
end $$;

drop policy if exists "Admins can view class schedules" on public.class_schedules;
drop policy if exists "Admins can insert class schedules" on public.class_schedules;
drop policy if exists "Admins can update class schedules" on public.class_schedules;
drop policy if exists "Admins can delete class schedules" on public.class_schedules;
drop policy if exists "Admins can view teacher student assignments" on public.teacher_student_assignments;
drop policy if exists "Admins can insert teacher student assignments" on public.teacher_student_assignments;