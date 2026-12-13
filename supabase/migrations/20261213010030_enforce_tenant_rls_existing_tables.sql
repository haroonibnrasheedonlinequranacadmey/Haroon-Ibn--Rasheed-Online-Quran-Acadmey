-- Enforce tenant boundaries on the existing operational tables without
-- removing their existing role-specific/public policies. Restrictive policies
-- intersect with existing policies, preventing cross-tenant access.
create table if not exists public.academy_domains (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 domain text not null unique,
 is_verified boolean not null default false,
 is_primary boolean not null default false,
 created_at timestamptz not null default now(),
 check(domain=lower(domain))
);
alter table public.academy_domains enable row level security;
create policy academy_domains_platform_manage on public.academy_domains
for all to authenticated using(public.is_platform_super_admin())
with check(public.is_platform_super_admin());

insert into public.academy_domains(academy_id,domain,is_verified,is_primary)
select id,'haroonibnrasheedonlinequranacadmey.github.io',true,true
from public.academies where slug='haroon-ibn-rasheed-online-quran-academy'
on conflict(domain) do update set academy_id=excluded.academy_id,is_verified=true,is_primary=true;

create or replace function public.public_academy_id()
returns uuid
language plpgsql
stable
security definer
set search_path=public,pg_temp
as $function$
declare host_name text; matched_id uuid;
begin
  begin
    host_name:=lower(coalesce(
      current_setting('request.headers',true)::jsonb->>'x-forwarded-host',
      current_setting('request.headers',true)::jsonb->>'host',
      ''
    ));
    host_name:=regexp_replace(host_name,':[0-9]+$','');
  exception when others then host_name:=''; end;

  if host_name<>'' then
    select academy_id into matched_id from public.academy_domains
    where domain=host_name and is_verified=true
    limit 1;
    if matched_id is not null then return matched_id; end if;
  end if;

  return (select id from public.academies where slug='haroon-ibn-rasheed-online-quran-academy' limit 1);
end;
$function$;
revoke all on function public.public_academy_id() from public;
grant execute on function public.public_academy_id() to anon,authenticated;

-- Backfill actual existing authenticated teacher/student portal identities
-- from their trusted profiles, never from client-supplied metadata.
insert into public.academy_members(academy_id,user_id,role,status)
select a.id,p.id,
       case when p.role='teacher' then 'teacher' else 'student' end,
       'active'
from public.academies a
cross join public.profiles p
join auth.users u on u.id=p.id
where a.slug='haroon-ibn-rasheed-online-quran-academy'
  and p.role in ('teacher','student')
on conflict(academy_id,user_id) do nothing;

-- Keep legacy public forms working while all tenant-owned inserts are otherwise
-- required to specify an academy_id and pass the relevant tenant policy.
alter table public.admissions alter column academy_id set default '48cb4834-9759-4b7e-8ec0-746923dd201a'::uuid;
alter table public.testimonials alter column academy_id set default '48cb4834-9759-4b7e-8ec0-746923dd201a'::uuid;
alter table public.video_comments alter column academy_id set default '48cb4834-9759-4b7e-8ec0-746923dd201a'::uuid;
alter table public.video_reactions alter column academy_id set default '48cb4834-9759-4b7e-8ec0-746923dd201a'::uuid;

do $policies$
declare t text;
tenant_tables text[]:=array[
'academy_private_conversations','academy_private_messages','admissions','articles',
'attendance','blog_videos','certificates','class_access','class_schedule',
'class_schedules','conversations','courses','faqs','fees','leaves','messages',
'notifications','payment_methods','site_content','site_settings','student_enrollments',
'student_payments','students','teacher_class_sessions','teacher_leaves',
'teacher_replacements','teacher_salaries','teacher_student_assignments','teachers',
'testimonials','video_comments','video_reactions'
];
begin
foreach t in array tenant_tables loop
  execute format(
    'create policy tenant_member_scope on public.%I as restrictive for all to authenticated using (public.is_platform_super_admin() or public.has_academy_role(academy_id,null)) with check (public.is_platform_super_admin() or public.has_academy_role(academy_id,null))',
    t
  );
  execute format(
    'create policy tenant_anon_domain_scope on public.%I as restrictive for all to anon using (academy_id=public.public_academy_id()) with check (academy_id=public.public_academy_id())',
    t
  );
  execute format(
    'create policy tenant_owner_admin_manage on public.%I for all to authenticated using (public.is_platform_super_admin() or public.has_academy_role(academy_id,array[''owner'',''admin''])) with check (public.is_platform_super_admin() or public.has_academy_role(academy_id,array[''owner'',''admin'']))',
    t
  );
end loop;
end
$policies$;

create index if not exists idx_academy_domains_domain_verified on public.academy_domains(domain,is_verified);
