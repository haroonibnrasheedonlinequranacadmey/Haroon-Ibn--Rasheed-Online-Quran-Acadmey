-- Multi-tenant foundation for the existing Quran Academy project.
-- Additive only: preserves all existing rows and identifiers. Legacy operational
-- tables receive a nullable academy_id and are backfilled to the first tenant.
create extension if not exists pgcrypto;

create table if not exists public.academies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status text not null default 'active' check (status in ('trial','active','suspended','cancelled','archived')),
  owner_email text,
  website_title text,
  logo_url text,
  favicon_url text,
  primary_color text not null default '#142b4a',
  secondary_color text not null default '#c8a45d',
  contact_email text,
  phone text,
  whatsapp text,
  website_description text,
  address text,
  social_links jsonb not null default '{}'::jsonb,
  footer_content text,
  timezone text not null default 'Asia/Karachi',
  currency text not null default 'PKR',
  setup_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

create table if not exists public.academy_members (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','teacher','student','parent')),
  status text not null default 'active' check (status in ('invited','active','suspended','removed')),
  created_at timestamptz not null default now(),
  unique (academy_id,user_id)
);

create table if not exists public.academy_settings (
  academy_id uuid primary key references public.academies(id) on delete cascade,
  branding jsonb not null default '{}'::jsonb,
  operational jsonb not null default '{}'::jsonb,
  notifications jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  monthly_price_pkr numeric(12,2) not null default 0 check (monthly_price_pkr >= 0),
  yearly_price_pkr numeric(12,2) check (yearly_price_pkr is null or yearly_price_pkr >= 0),
  student_limit integer check (student_limit is null or student_limit >= 0),
  teacher_limit integer check (teacher_limit is null or teacher_limit >= 0),
  admin_limit integer check (admin_limit is null or admin_limit >= 0),
  storage_limit_mb bigint check (storage_limit_mb is null or storage_limit_mb >= 0),
  feature_permissions jsonb not null default '{}'::jsonb,
  duration_days integer not null default 30 check (duration_days > 0),
  grace_period_days integer not null default 7 check (grace_period_days >= 0),
  upgrade_rules jsonb not null default '{}'::jsonb,
  downgrade_rules jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.academy_subscriptions (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  plan_id uuid references public.subscription_plans(id) on delete set null,
  status text not null default 'trial' check (status in ('trial','pending_payment','active','past_due','grace_period','suspended','cancelled','expired')),
  starts_at timestamptz not null default now(),
  current_period_start timestamptz,
  current_period_end timestamptz,
  trial_ends_at timestamptz,
  grace_ends_at timestamptz,
  cancelled_at timestamptz,
  custom_student_limit integer,
  custom_teacher_limit integer,
  custom_admin_limit integer,
  custom_features jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.academy_payments (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  subscription_id uuid references public.academy_subscriptions(id) on delete set null,
  amount_pkr numeric(12,2) not null check (amount_pkr >= 0),
  payment_method text not null default 'bank_transfer',
  transaction_reference text,
  payment_date date,
  proof_path text,
  status text not null default 'pending' check (status in ('pending','verified','rejected','refunded')),
  submitted_by uuid references auth.users(id),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.academy_invitations (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  email text not null,
  role text not null check (role in ('owner','admin','teacher','student','parent')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.academy_usage (
  academy_id uuid primary key references public.academies(id) on delete cascade,
  students_count integer not null default 0,
  teachers_count integer not null default 0,
  admins_count integer not null default 0,
  storage_used_bytes bigint not null default 0,
  measured_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  academy_id uuid references public.academies(id) on delete set null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.global_course_library (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  description text,
  category text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.teacher_availability (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  teacher_id uuid not null,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  timezone text not null default 'Asia/Karachi',
  is_open boolean not null default true,
  break_label text,
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists public.academy_parent_links (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  parent_user_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null,
  relationship text,
  created_at timestamptz not null default now(),
  unique (academy_id,parent_user_id,student_id)
);

-- The existing owner is explicitly seeded as the sole platform administrator
-- and as the owner of the first tenant. This does not trust user-editable metadata.
insert into public.academies (name,slug,status,owner_email,website_title,contact_email,timezone,currency,setup_completed)
values ('Haroon Ibn Rasheed Online Quran Academy',
        'haroon-ibn-rasheed-online-quran-academy',
        'active','easyquranlearning10@gmail.com',
        'Haroon Ibn Rasheed Online Quran Academy',
        'easyquranlearning10@gmail.com','Asia/Karachi','PKR',true)
on conflict (slug) do nothing;

insert into public.platform_admins (user_id,is_active)
select 'e3c4b63d-8a89-46b8-98cf-615f0b906ae4'::uuid,true
where exists (select 1 from auth.users where id='e3c4b63d-8a89-46b8-98cf-615f0b906ae4'::uuid)
on conflict (user_id) do update set is_active=true;

insert into public.academy_members (academy_id,user_id,role,status)
select a.id,'e3c4b63d-8a89-46b8-98cf-615f0b906ae4'::uuid,'owner','active'
from public.academies a
where a.slug='haroon-ibn-rasheed-online-quran-academy'
and exists (select 1 from auth.users where id='e3c4b63d-8a89-46b8-98cf-615f0b906ae4'::uuid)
on conflict (academy_id,user_id) do update set role='owner',status='active';

insert into public.academy_settings (academy_id,branding,operational)
select id,
       jsonb_build_object('academy_name',name,'website_title',website_title,'primary_color',primary_color,'secondary_color',secondary_color),
       jsonb_build_object('timezone',timezone,'currency',currency)
from public.academies
where slug='haroon-ibn-rasheed-online-quran-academy'
on conflict (academy_id) do nothing;

insert into public.academy_usage (academy_id)
select id from public.academies where slug='haroon-ibn-rasheed-online-quran-academy'
on conflict (academy_id) do nothing;

-- Attach all existing operational/site-content records to the first tenant.
do $migration$
declare
  t text;
  tenant_id uuid;
  tenant_tables text[] := array[
    'academy_private_conversations','academy_private_messages','admissions','articles',
    'attendance','blog_videos','certificates','class_access','class_schedule',
    'class_schedules','conversations','courses','faqs','fees','leaves','messages',
    'notifications','payment_methods','site_content','site_settings','student_enrollments',
    'student_payments','students','teacher_class_sessions','teacher_leaves',
    'teacher_replacements','teacher_salaries','teacher_student_assignments','teachers',
    'testimonials','video_comments','video_reactions'
  ];
begin
  select id into tenant_id from public.academies
  where slug='haroon-ibn-rasheed-online-quran-academy';

  foreach t in array tenant_tables loop
    execute format('alter table public.%I add column if not exists academy_id uuid',t);
    execute format('update public.%I set academy_id = $1 where academy_id is null',t) using tenant_id;
    execute format('create index if not exists %I on public.%I (academy_id)', 'idx_'||t||'_academy_id', t);
    if not exists (
      select 1 from pg_constraint
      where conname = 'fk_'||t||'_academy'
        and conrelid = format('public.%I',t)::regclass
    ) then
      execute format('alter table public.%I add constraint %I foreign key (academy_id) references public.academies(id) on delete restrict not valid',t,'fk_'||t||'_academy');
      execute format('alter table public.%I validate constraint %I',t,'fk_'||t||'_academy');
    end if;
  end loop;
end
$migration$;

create index if not exists idx_academy_members_user_status on public.academy_members(user_id,status);
create index if not exists idx_academy_members_academy_role on public.academy_members(academy_id,role,status);
create index if not exists idx_academy_subscriptions_academy_status on public.academy_subscriptions(academy_id,status);
create index if not exists idx_academy_payments_academy_status on public.academy_payments(academy_id,status);
create index if not exists idx_audit_logs_academy_created on public.audit_logs(academy_id,created_at desc);
create index if not exists idx_teacher_availability_academy_teacher on public.teacher_availability(academy_id,teacher_id,weekday);

create or replace function public.is_platform_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $function$
  select exists (
    select 1 from public.platform_admins pa
    where pa.user_id = auth.uid() and pa.is_active = true
  );
$function$;

create or replace function public.has_academy_role(p_academy_id uuid,p_roles text[] default null)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $function$
  select exists (
    select 1 from public.academy_members m
    where m.academy_id = p_academy_id
      and m.user_id = auth.uid()
      and m.status = 'active'
      and (p_roles is null or m.role = any(p_roles))
  );
$function$;

create or replace function public.current_academy_id()
returns uuid
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  requested_id uuid;
  membership_count integer;
  only_id uuid;
begin
  begin
    requested_id := nullif(
      current_setting('request.jwt.claims',true)::jsonb
        ->'app_metadata'->>'active_academy_id',''
    )::uuid;
  exception when others then
    requested_id := null;
  end;

  if requested_id is not null and public.has_academy_role(requested_id,null) then
    return requested_id;
  end if;

  select count(*),min(m.academy_id::text)::uuid
    into membership_count,only_id
  from public.academy_members m
  where m.user_id=auth.uid() and m.status='active';

  if membership_count=1 then return only_id; end if;
  return null;
end;
$function$;

revoke all on function public.is_platform_super_admin() from public;
revoke all on function public.has_academy_role(uuid,text[]) from public;
revoke all on function public.current_academy_id() from public;
grant execute on function public.is_platform_super_admin() to authenticated;
grant execute on function public.has_academy_role(uuid,text[]) to authenticated;
grant execute on function public.current_academy_id() to authenticated;

-- New SaaS control-plane tables are protected from their first deployment.
alter table public.academies enable row level security;
alter table public.platform_admins enable row level security;
alter table public.academy_members enable row level security;
alter table public.academy_settings enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.academy_subscriptions enable row level security;
alter table public.academy_payments enable row level security;
alter table public.academy_invitations enable row level security;
alter table public.academy_usage enable row level security;
alter table public.audit_logs enable row level security;
alter table public.global_course_library enable row level security;
alter table public.teacher_availability enable row level security;
alter table public.academy_parent_links enable row level security;

create policy platform_admins_self_read on public.platform_admins
for select to authenticated using (user_id=auth.uid() or public.is_platform_super_admin());
create policy platform_admins_platform_manage on public.platform_admins
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());

create policy academies_member_read on public.academies
for select to authenticated using (public.has_academy_role(id,null) or public.is_platform_super_admin());
create policy academies_platform_manage on public.academies
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());
create policy academies_owner_update on public.academies
for update to authenticated using (public.has_academy_role(id,array['owner','admin'])) with check (public.has_academy_role(id,array['owner','admin']));

create policy academy_members_read on public.academy_members
for select to authenticated using (user_id=auth.uid() or public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());
create policy academy_members_platform_manage on public.academy_members
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());
create policy academy_members_owner_manage on public.academy_members
for all to authenticated using (public.has_academy_role(academy_id,array['owner'])) with check (public.has_academy_role(academy_id,array['owner']));

create policy academy_settings_member_read on public.academy_settings
for select to authenticated using (public.has_academy_role(academy_id,null) or public.is_platform_super_admin());
create policy academy_settings_owner_manage on public.academy_settings
for all to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin())
with check (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());

create policy subscription_plans_active_read on public.subscription_plans
for select to anon,authenticated using (is_active=true and is_public=true);
create policy subscription_plans_platform_manage on public.subscription_plans
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());

create policy academy_subscriptions_member_read on public.academy_subscriptions
for select to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());
create policy academy_subscriptions_platform_manage on public.academy_subscriptions
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());

create policy academy_payments_owner_read on public.academy_payments
for select to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());
create policy academy_payments_owner_submit on public.academy_payments
for insert to authenticated with check (public.has_academy_role(academy_id,array['owner']));
create policy academy_payments_platform_manage on public.academy_payments
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());

create policy academy_invitations_owner_manage on public.academy_invitations
for all to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin())
with check (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());

create policy academy_usage_owner_read on public.academy_usage
for select to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());
create policy academy_usage_platform_manage on public.academy_usage
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());

create policy audit_logs_owner_read on public.audit_logs
for select to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());
create policy audit_logs_platform_manage on public.audit_logs
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());

create policy global_courses_active_read on public.global_course_library
for select to anon,authenticated using (is_active=true);
create policy global_courses_platform_manage on public.global_course_library
for all to authenticated using (public.is_platform_super_admin()) with check (public.is_platform_super_admin());

create policy teacher_availability_member_read on public.teacher_availability
for select to authenticated using (public.has_academy_role(academy_id,null) or public.is_platform_super_admin());
create policy teacher_availability_admin_manage on public.teacher_availability
for all to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin())
with check (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());

create policy academy_parent_links_parent_read on public.academy_parent_links
for select to authenticated using (parent_user_id=auth.uid() or public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());
create policy academy_parent_links_admin_manage on public.academy_parent_links
for all to authenticated using (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin())
with check (public.has_academy_role(academy_id,array['owner','admin']) or public.is_platform_super_admin());
