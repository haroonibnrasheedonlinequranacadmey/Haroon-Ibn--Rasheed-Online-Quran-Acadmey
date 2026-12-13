-- Tenant portal security hardening.
-- Apply only after a database backup and review of the target project's RLS policies.
-- Removes broad "any academy member can manage every row" policies while retaining
-- owner/admin management policies and purpose-built teacher/student policies.

begin;

do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname='public'
      and policyname = 'tenant_member_scope'
  loop
    execute format('drop policy if exists %I on %I.%I',p.policyname,p.schemaname,p.tablename);
  end loop;
end $$;

drop policy if exists academy_holidays_tenant_scope on public.academy_holidays;

-- Students may read only their own class-session records. They must never change
-- attendance/session status directly; teachers and academy admins control that.
drop policy if exists "Students can update own class sessions" on public.teacher_class_sessions;
drop policy if exists "Students can view own sessions" on public.teacher_class_sessions;
create policy student_read_own_class_sessions
on public.teacher_class_sessions
for select to authenticated
using (
  exists (
    select 1 from public.students s
    where s.id=teacher_class_sessions.student_id
      and s.academy_id=teacher_class_sessions.academy_id
      and coalesce(s.user_id,s.account_id)=auth.uid()
  )
);

-- Student payment records are keyed to the academy's student row, not necessarily
-- the Auth UUID. Preserve support for legacy rows keyed directly to auth.uid().
drop policy if exists "student can view own payments" on public.student_payments;
drop policy if exists student_submit_own_payment on public.student_payments;
drop policy if exists student_read_own_payment_rows on public.student_payments;
drop policy if exists student_submit_pending_payment on public.student_payments;

create policy student_read_own_payment_rows
on public.student_payments
for select to authenticated
using (
  exists (
    select 1 from public.students s
    where s.academy_id=student_payments.academy_id
      and coalesce(s.user_id,s.account_id)=auth.uid()
      and student_payments.student_id in (s.id,auth.uid())
  )
);

create policy student_submit_pending_payment
on public.student_payments
for insert to authenticated
with check (
  amount is not null and amount > 0
  and status='pending'
  and paid_at is null
  and admin_notes is null
  and proof_url is not null
  and exists (
    select 1 from public.students s
    where s.academy_id=student_payments.academy_id
      and coalesce(s.user_id,s.account_id)=auth.uid()
      and student_payments.student_id in (s.id,auth.uid())
      and student_payments.proof_url like
        (student_payments.academy_id::text || '/' || s.id::text || '/%')
  )
);

-- Teachers can view their own salary slips only. Owner/admin management policy
-- remains in force for the academy.
drop policy if exists teacher_read_own_salary on public.teacher_salaries;
create policy teacher_read_own_salary
on public.teacher_salaries
for select to authenticated
using (
  exists (
    select 1 from public.teachers t
    where t.academy_id=teacher_salaries.academy_id
      and (t.id=teacher_salaries.teacher_id or t.account_id=teacher_salaries.teacher_id)
      and (t.account_id=auth.uid() or t.id=auth.uid())
  )
);

-- Explicit same-academy contact permission for teacher/student <-> owner/admin.
-- This does not permit cross-academy messaging.
create or replace function public.academy_private_student_admin_allowed(p_one uuid,p_two uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public','pg_temp'
as $$
  select auth.uid() in (p_one,p_two) and exists (
    select 1
    from public.academy_members m1
    join public.academy_members m2
      on m2.academy_id=m1.academy_id
     and m2.user_id=p_two
     and m2.status='active'
    join public.academies a on a.id=m1.academy_id and a.status='active'
    where m1.user_id=p_one
      and m1.status='active'
      and (
        (m1.role in ('student','teacher') and m2.role in ('owner','admin'))
        or
        (m2.role in ('student','teacher') and m1.role in ('owner','admin'))
      )
  );
$$;

revoke all on function public.academy_private_student_admin_allowed(uuid,uuid) from public,anon;
grant execute on function public.academy_private_student_admin_allowed(uuid,uuid) to authenticated;

drop policy if exists academy_private_conversations_student_admin_insert on public.academy_private_conversations;
create policy academy_private_conversations_student_admin_insert
on public.academy_private_conversations
for insert to authenticated
with check (
  created_by=auth.uid()
  and public.academy_private_student_admin_allowed(user_one,user_two)
);

create or replace function public.academy_private_can_send(p_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public','pg_temp'
as $$
  select exists (
    select 1
    from public.academy_private_conversations c
    where c.id=p_conversation
      and auth.uid() in(c.user_one,c.user_two)
      and (
        public.academy_private_pair_allowed(c.user_one,c.user_two)
        or public.academy_private_student_admin_allowed(c.user_one,c.user_two)
      )
  );
$$;

revoke all on function public.academy_private_can_send(uuid) from public,anon;
grant execute on function public.academy_private_can_send(uuid) to authenticated;

create or replace function public.academy_private_contacts()
returns table(user_id uuid,display_name text,user_role text)
language plpgsql
stable
security definer
set search_path to 'public','pg_temp'
as $$
declare
  my_academy uuid;
begin
  if auth.uid() is null then
    raise exception 'Login required';
  end if;

  select m.academy_id into my_academy
  from public.academy_members m
  where m.user_id=auth.uid() and m.status='active'
  order by case when m.role in ('owner','admin') then 0 else 1 end
  limit 1;

  if my_academy is null then
    raise exception 'Active academy membership not found';
  end if;

  return query
  select distinct
    p.id,
    coalesce(nullif(p.full_name,''),'Academy User'),
    lower(m.role)
  from public.academy_members m
  join public.profiles p on p.id=m.user_id
  where m.academy_id=my_academy
    and m.status='active'
    and p.id<>auth.uid()
    and (
      public.academy_private_pair_allowed(auth.uid(),p.id)
      or public.academy_private_student_admin_allowed(auth.uid(),p.id)
    )
  order by 2;
end;
$$;

revoke all on function public.academy_private_contacts() from public,anon;
grant execute on function public.academy_private_contacts() to authenticated;

create or replace function public.academy_open_private_conversation(p_other_user uuid)
returns uuid
language plpgsql
security definer
set search_path to 'public','pg_temp'
as $$
declare
  a uuid;
  b uuid;
  thread_id uuid;
  v_academy_id uuid;
begin
  if auth.uid() is null or p_other_user is null or p_other_user=auth.uid() then
    raise exception 'Invalid chat contact';
  end if;

  if not public.academy_private_pair_allowed(auth.uid(),p_other_user)
     and not public.academy_private_student_admin_allowed(auth.uid(),p_other_user) then
    raise exception 'You are not allowed to message this account.';
  end if;

  select m1.academy_id into v_academy_id
  from public.academy_members m1
  join public.academy_members m2
    on m2.academy_id=m1.academy_id
   and m2.user_id=p_other_user
   and m2.status='active'
  where m1.user_id=auth.uid()
    and m1.status='active'
  order by case when m1.role in ('owner','admin') then 0 else 1 end
  limit 1;

  if v_academy_id is null then
    select l.academy_id into v_academy_id
    from public.academy_parent_links l
    join public.students s on s.id=l.student_id and s.academy_id=l.academy_id
    join public.teachers t on t.id=s.teacher_id
    where l.parent_user_id in (auth.uid(),p_other_user)
      and l.consent_status='approved'
      and (t.account_id in (auth.uid(),p_other_user) or t.id in (auth.uid(),p_other_user))
    order by l.created_at desc
    limit 1;
  end if;

  if v_academy_id is null then
    raise exception 'Could not resolve the shared academy for this conversation';
  end if;

  if auth.uid()<p_other_user then
    a:=auth.uid(); b:=p_other_user;
  else
    a:=p_other_user; b:=auth.uid();
  end if;

  insert into public.academy_private_conversations(user_one,user_two,created_by,academy_id)
  values(a,b,auth.uid(),v_academy_id)
  on conflict(user_one,user_two)
  do update set user_one=excluded.user_one
  returning id into thread_id;

  return thread_id;
end;
$$;

revoke all on function public.academy_open_private_conversation(uuid) from public,anon;
grant execute on function public.academy_open_private_conversation(uuid) to authenticated;


-- Global admin status must mean the primary Haroon academy administrator or
-- a platform super-admin, never merely any tenant profile whose role says admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path to 'public','pg_temp'
as 'select public.is_platform_super_admin()
    or exists (
      select 1
      from public.academy_members m
      where m.user_id=auth.uid()
        and m.academy_id = ''48cb4834-9759-4b7e-8ec0-746923dd201a''::uuid
        and m.role in (''owner'',''admin'')
        and m.status=''active''
    );';

revoke all on function public.is_admin() from public,anon;
grant execute on function public.is_admin() to anon,authenticated;

-- Tenant owners may read profile cards only for members of their own academy.
drop policy if exists tenant_owner_read_member_profiles on public.profiles;
create policy tenant_owner_read_member_profiles
on public.profiles
for select to authenticated
using (
  exists (
    select 1
    from public.academy_members mine
    join public.academy_members target
      on target.academy_id=mine.academy_id
     and target.user_id=profiles.id
     and target.status='active'
    where mine.user_id=auth.uid()
      and mine.status='active'
      and mine.role in ('owner','admin')
  )
);

-- Site settings are global/public only for the primary public academy. Tenant
-- owners retain access to their own academy settings through tenant owner RLS.
drop policy if exists settings_public_read on public.site_settings;
create policy settings_public_read
on public.site_settings
for select to anon,authenticated
using (academy_id=public.public_academy_id());


-- Students may submit a leave request for their own student record only.
drop policy if exists student_submit_own_leaves on public.leaves;
create policy student_submit_own_leaves
on public.leaves
for insert to authenticated
with check (
  status='pending'
  and approved_by is null
  and approved_at is null
  and exists (
    select 1 from public.students s
    where s.id=leaves.student_id
      and s.academy_id=leaves.academy_id
      and coalesce(s.user_id,s.account_id)=auth.uid()
  )
);


-- Owner inbox contacts are explicitly scoped to the academy selected in the
-- owner dashboard, including owners who manage more than one academy.
create or replace function public.academy_private_contacts_for_academy(p_academy uuid)
returns table(user_id uuid,display_name text,user_role text)
language sql
stable
security definer
set search_path to 'public','pg_temp'
as $function$
  select
    p.id,
    coalesce(nullif(p.full_name,''),'Academy User'),
    lower(m.role)
  from public.academy_members mine
  join public.academy_members m
    on m.academy_id=mine.academy_id
   and m.status='active'
  join public.profiles p on p.id=m.user_id
  where mine.user_id=auth.uid()
    and mine.academy_id=p_academy
    and mine.status='active'
    and mine.role in ('owner','admin')
    and m.user_id<>auth.uid()
    and (
      public.academy_private_pair_allowed(auth.uid(),m.user_id)
      or public.academy_private_student_admin_allowed(auth.uid(),m.user_id)
    )
  order by lower(m.role),coalesce(p.full_name,'');
$function$;

revoke all on function public.academy_private_contacts_for_academy(uuid) from public,anon;
grant execute on function public.academy_private_contacts_for_academy(uuid) to authenticated;


-- Retain tenant_anon_domain_scope as a restrictive guard for anonymous
-- traffic: it limits anonymous access to the public academy only. The broad
-- authenticated tenant_member_scope is removed above and replaced by
-- operation-specific owner/teacher/student/public policies below.
drop policy if exists public_read_blog_videos on public.blog_videos;
create policy public_read_blog_videos
on public.blog_videos
for select to anon,authenticated
using (
  (is_published is true or public.is_admin())
  and (academy_id=public.public_academy_id() or public.has_academy_role(academy_id,null))
);
drop policy if exists "Public can view approved video comments" on public.video_comments;
create policy "Public can view approved video comments"
on public.video_comments
for select to anon,authenticated
using (is_approved is true and (academy_id=public.public_academy_id() or public.has_academy_role(academy_id,null)));
alter table public.video_comments alter column is_approved set default false;
drop policy if exists "Public can add video comments" on public.video_comments;
create policy "Public can add video comments"
on public.video_comments
for insert to anon,authenticated
with check (academy_id=public.public_academy_id() and is_approved is true and char_length(trim(name)) between 1 and 100 and char_length(trim(comment)) between 1 and 2000);
drop policy if exists "Public can view video reactions" on public.video_reactions;
create policy "Public can view video reactions"
on public.video_reactions
for select to anon,authenticated
using (academy_id=public.public_academy_id() or public.has_academy_role(academy_id,null));
drop policy if exists "Public can add video reactions" on public.video_reactions;
create policy "Public can add video reactions"
on public.video_reactions
for insert to anon,authenticated
with check (academy_id=public.public_academy_id() and reaction=any(array['like','dislike']::text[]) and char_length(trim(visitor_key)) between 10 and 200);
drop policy if exists "Public can update own video reaction" on public.video_reactions;
create policy "Public can update own video reaction"
on public.video_reactions
for update to anon,authenticated
using (academy_id=public.public_academy_id() and char_length(trim(visitor_key)) between 10 and 200)
with check (academy_id=public.public_academy_id() and reaction=any(array['like','dislike']::text[]) and char_length(trim(visitor_key)) between 10 and 200);
drop policy if exists "Public can delete own video reaction" on public.video_reactions;
create policy "Public can delete own video reaction"
on public.video_reactions
for delete to anon,authenticated
using (academy_id=public.public_academy_id() and char_length(trim(visitor_key)) between 10 and 200);


-- Public content reads must be limited to the public academy for visitors,
-- or the caller's own academy for authenticated tenant members.
drop policy if exists courses_public_read on public.courses;
drop policy if exists public_read_courses on public.courses;
create policy public_read_courses on public.courses for select to anon,authenticated
using ((active is true or is_active is true)
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

drop policy if exists faqs_public_read on public.faqs;
drop policy if exists public_read_faqs on public.faqs;
create policy public_read_faqs on public.faqs for select to anon,authenticated
using ((active is true or is_active is true)
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

drop policy if exists fees_public_read on public.fees;
create policy fees_public_read on public.fees for select to anon,authenticated
using (active is true
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

drop policy if exists payment_methods_public_read on public.payment_methods;
drop policy if exists public_read_payment_methods on public.payment_methods;
create policy public_read_payment_methods on public.payment_methods for select to anon,authenticated
using ((enabled is true or is_active is true)
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

drop policy if exists teachers_public_read on public.teachers;
create policy teachers_public_read on public.teachers for select to anon,authenticated
using (active is true
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

drop policy if exists public_read_articles on public.articles;
create policy public_read_articles on public.articles for select to anon,authenticated
using ((is_published is true or public.is_admin())
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

drop policy if exists public_read_site_content on public.site_content;
create policy public_read_site_content on public.site_content for select to anon,authenticated
using ((is_active is true or public.is_admin())
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

drop policy if exists public_read_testimonials on public.testimonials;
drop policy if exists testimonials_public_read on public.testimonials;
create policy public_read_testimonials on public.testimonials for select to anon,authenticated
using ((active is true or is_active is true)
  and (academy_id=public.public_academy_id()
       or (auth.uid() is not null and public.has_academy_role(academy_id,null))));

alter table public.testimonials alter column active set default false;
alter table public.testimonials alter column is_active set default false;
drop policy if exists testimonials_public_submit on public.testimonials;
create policy testimonials_public_submit on public.testimonials for insert to anon,authenticated
with check (academy_id=public.public_academy_id()
  and active is false
  and is_active is false
  and rating between 1 and 5
  and char_length(trim(student_name)) between 1 and 120
  and char_length(trim(review)) between 1 and 3000);

drop policy if exists admissions_public_insert on public.admissions;
create policy admissions_public_insert on public.admissions for insert to anon,authenticated
with check ((academy_id=public.public_academy_id()
  or (auth.uid() is not null and public.has_academy_role(academy_id,null)))
  and status='new' and admin_notes is null);

drop policy if exists "Public can add video comments" on public.video_comments;
create policy "Public can add video comments" on public.video_comments for insert to anon,authenticated
with check (academy_id=public.public_academy_id()
  and is_approved is false
  and char_length(trim(name)) between 1 and 100
  and char_length(trim(comment)) between 1 and 2000);

commit;
