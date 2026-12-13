-- Teacher leave requests: pending by default, teacher-owned submission/read,
-- and owner/admin review metadata. Existing rows and their statuses are preserved.
alter table public.teacher_leaves
  add column if not exists approved_by uuid,
  add column if not exists approved_at timestamptz,
  add column if not exists admin_note text;

alter table public.teacher_leaves
  alter column status set default 'pending';

create index if not exists idx_teacher_leaves_academy_status_dates
  on public.teacher_leaves (academy_id, status, start_date, end_date);

create index if not exists idx_teacher_leaves_teacher_created
  on public.teacher_leaves (teacher_id, created_at desc);

drop policy if exists teacher_leaves_teacher_select_own on public.teacher_leaves;
create policy teacher_leaves_teacher_select_own
  on public.teacher_leaves
  for select
  to authenticated
  using (
    exists (
      select 1 from public.teachers t
      where t.id = teacher_leaves.teacher_id
        and t.academy_id = teacher_leaves.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );

drop policy if exists teacher_leaves_teacher_submit_own on public.teacher_leaves;
create policy teacher_leaves_teacher_submit_own
  on public.teacher_leaves
  for insert
  to authenticated
  with check (
    status = 'pending'
    and approved_by is null
    and approved_at is null
    and exists (
      select 1 from public.teachers t
      where t.id = teacher_leaves.teacher_id
        and t.academy_id = teacher_leaves.academy_id
        and (t.account_id = (select auth.uid()) or t.id = (select auth.uid()))
    )
  );

grant select, insert on public.teacher_leaves to authenticated;
