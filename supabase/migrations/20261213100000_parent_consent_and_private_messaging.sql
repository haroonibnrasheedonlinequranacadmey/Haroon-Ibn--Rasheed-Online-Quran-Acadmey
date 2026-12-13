-- Parent-child relationship consent, parent linking and private parent messaging.
alter table public.academy_parent_links
  add column if not exists consent_status text not null default 'pending',
  add column if not exists consent_requested_at timestamptz not null default now(),
  add column if not exists consent_responded_at timestamptz,
  add column if not exists consent_responded_by uuid,
  add column if not exists consent_note text,
  add column if not exists created_by uuid;

update public.academy_parent_links
set consent_status='approved',
    consent_responded_at=coalesce(consent_responded_at,created_at),
    consent_note=coalesce(consent_note,'Existing parent link retained when consent tracking was introduced.')
where consent_status='pending';

alter table public.academy_parent_links drop constraint if exists academy_parent_links_consent_status_check;
alter table public.academy_parent_links add constraint academy_parent_links_consent_status_check
  check (consent_status in ('pending','approved','declined'));
create index if not exists idx_academy_parent_links_parent_consent
  on public.academy_parent_links(parent_user_id,consent_status,academy_id);

drop policy if exists tenant_member_scope on public.academy_parent_links;
create policy tenant_member_scope on public.academy_parent_links
  as restrictive for all to authenticated
  using (is_platform_super_admin() or has_academy_role(academy_id,null::text[]))
  with check (is_platform_super_admin() or has_academy_role(academy_id,null::text[]));

create or replace function public.admin_link_parent_to_student(
  p_parent_user_id uuid,p_student_id uuid,p_relationship text default 'Parent/Guardian'
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_academy_id uuid; v_parent_role text; v_member_role text; v_link_id uuid;
begin
  if auth.uid() is null or p_parent_user_id is null or p_student_id is null then raise exception 'Parent account and student are required'; end if;
  select s.academy_id into v_academy_id from public.students s where s.id=p_student_id;
  if v_academy_id is null then raise exception 'Student not found'; end if;
  if not public.is_platform_super_admin() and not public.has_academy_role(v_academy_id,array['owner','admin']::text[]) then raise exception 'Only academy owners/admins can link a parent'; end if;
  select lower(p.role) into v_parent_role from public.profiles p where p.id=p_parent_user_id;
  if v_parent_role is distinct from 'parent' then raise exception 'The selected account must have the Parent role'; end if;
  select m.role into v_member_role from public.academy_members m where m.academy_id=v_academy_id and m.user_id=p_parent_user_id;
  if v_member_role is not null and v_member_role <> 'parent' then raise exception 'This account already has a different role in this academy'; end if;
  insert into public.academy_members(academy_id,user_id,role,status)
  values(v_academy_id,p_parent_user_id,'parent','active')
  on conflict(academy_id,user_id) do update set status='active'
  where public.academy_members.role='parent';
  insert into public.academy_parent_links(academy_id,parent_user_id,student_id,relationship,created_by,consent_status,consent_requested_at)
  values(v_academy_id,p_parent_user_id,p_student_id,nullif(trim(coalesce(p_relationship,'')),''),auth.uid(),'pending',now())
  on conflict(academy_id,parent_user_id,student_id)
  do update set
    relationship=coalesce(excluded.relationship,public.academy_parent_links.relationship),
    consent_status=case when public.academy_parent_links.consent_status='approved' then 'approved' else 'pending' end,
    consent_requested_at=case when public.academy_parent_links.consent_status='approved' then public.academy_parent_links.consent_requested_at else now() end,
    consent_responded_at=case when public.academy_parent_links.consent_status='approved' then public.academy_parent_links.consent_responded_at else null end,
    consent_responded_by=case when public.academy_parent_links.consent_status='approved' then public.academy_parent_links.consent_responded_by else null end
  returning id into v_link_id;
  return v_link_id;
end; $$;
revoke all on function public.admin_link_parent_to_student(uuid,uuid,text) from public,anon;
grant execute on function public.admin_link_parent_to_student(uuid,uuid,text) to authenticated;

create or replace function public.get_parent_consent_requests()
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_uid uuid:=auth.uid(); v_result jsonb;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'academy_id',l.academy_id,'academy_name',a.name,
    'student_id',l.student_id,'student_name',s.full_name,'relationship',l.relationship,
    'requested_at',l.consent_requested_at) order by l.consent_requested_at desc),'[]'::jsonb)
  into v_result
  from public.academy_parent_links l
  left join public.students s on s.id=l.student_id and s.academy_id=l.academy_id
  left join public.academies a on a.id=l.academy_id
  where l.parent_user_id=v_uid and l.consent_status='pending'
    and public.has_academy_role(l.academy_id,array['parent']::text[]);
  return v_result;
end; $$;
revoke all on function public.get_parent_consent_requests() from public,anon;
grant execute on function public.get_parent_consent_requests() to authenticated;

create or replace function public.respond_parent_link_consent(p_link_id uuid,p_decision text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_link public.academy_parent_links%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_decision not in ('approved','declined') then raise exception 'Decision must be approved or declined'; end if;
  select * into v_link from public.academy_parent_links
  where id=p_link_id and parent_user_id=auth.uid() for update;
  if not found then raise exception 'Parent link request not found'; end if;
  if v_link.consent_status <> 'pending' then raise exception 'This consent request has already been reviewed'; end if;
  if not public.has_academy_role(v_link.academy_id,array['parent']::text[]) then raise exception 'Active parent membership is required' using errcode='42501'; end if;
  update public.academy_parent_links set consent_status=p_decision,consent_responded_at=now(),consent_responded_by=auth.uid() where id=p_link_id;
  return jsonb_build_object('id',p_link_id,'consent_status',p_decision);
end; $$;
revoke all on function public.respond_parent_link_consent(uuid,text) from public,anon;
grant execute on function public.respond_parent_link_consent(uuid,text) to authenticated;

create or replace function public.get_parent_portal_overview()
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_uid uuid:=auth.uid(); v_result jsonb;
begin
  if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if not exists(select 1 from public.academy_parent_links l where l.parent_user_id=v_uid
    and public.has_academy_role(l.academy_id,array['parent']::text[])) then
    raise exception 'Parent membership required' using errcode='42501';
  end if;
  select jsonb_build_object('children',coalesce(jsonb_agg(jsonb_build_object(
    'academy_id',l.academy_id,'student_id',s.id,'full_name',s.full_name,'course',s.course,'status',s.status,'timezone',s.timezone,
    'schedules',coalesce((select jsonb_agg(jsonb_build_object('course',cs.course,'days',cs.class_days,'time',cs.class_time,'duration_minutes',cs.duration_minutes,'timezone',cs.schedule_timezone) order by cs.class_time)
      from public.class_schedules cs where cs.academy_id=l.academy_id and cs.student_id=s.id and cs.active=true),'[]'::jsonb),
    'attendance',coalesce((select jsonb_agg(jsonb_build_object('status',x.status,'date',x.created_at))
      from (select status,created_at from public.attendance where academy_id=l.academy_id and student_id=s.id order by created_at desc limit 10) x),'[]'::jsonb),
    'payments',coalesce((select jsonb_agg(jsonb_build_object('amount',x.amount,'currency',x.currency,'method',x.method,'status',x.status,'payment_date',x.payment_date,'paid_at',x.paid_at,'course',x.course))
      from (select amount,currency,method,status,payment_date,paid_at,course from public.student_payments
        where academy_id=l.academy_id and student_id=coalesce(s.user_id,s.account_id)
        order by coalesce(paid_at,created_at) desc limit 10) x),'[]'::jsonb),
    'lessons',coalesce((select jsonb_agg(jsonb_build_object('date',x.class_date,'status',x.status,'lesson_name',x.lesson_name,'description',x.description,'performance',x.student_performance))
      from (select class_date,status,lesson_name,description,student_performance from public.teacher_class_sessions
        where academy_id=l.academy_id and student_id=s.id order by class_date desc limit 10) x),'[]'::jsonb)
  ) order by s.full_name),'[]'::jsonb))
  into v_result
  from public.academy_parent_links l join public.students s on s.id=l.student_id and s.academy_id=l.academy_id
  where l.parent_user_id=v_uid and l.consent_status='approved'
    and public.has_academy_role(l.academy_id,array['parent']::text[]);
  return coalesce(v_result,jsonb_build_object('children','[]'::jsonb));
end; $$;
revoke all on function public.get_parent_portal_overview() from public,anon;
grant execute on function public.get_parent_portal_overview() to authenticated;

create or replace function public.academy_private_pair_allowed(p_one uuid,p_two uuid)
returns boolean language plpgsql stable security definer set search_path=public,pg_temp as $$
declare r_one text; r_two text; student_uid uuid; teacher_uid uuid; parent_uid uuid; admin_uid uuid;
  student_record uuid; teacher_record uuid; assigned boolean:=false;
begin
  if auth.uid() is null or p_one is null or p_two is null or p_one=p_two then return false; end if;
  if public.is_admin() then return true; end if;
  select lower(role) into r_one from public.profiles where id=p_one;
  select lower(role) into r_two from public.profiles where id=p_two;
  if r_one is null or r_two is null then return false; end if;

  if (r_one='parent' and r_two='teacher') or (r_two='parent' and r_one='teacher') then
    if r_one='parent' then parent_uid:=p_one; teacher_uid:=p_two; else parent_uid:=p_two; teacher_uid:=p_one; end if;
    if auth.uid() not in (parent_uid,teacher_uid) then return false; end if;
    select t.id into teacher_record from public.teachers t
      where t.account_id=teacher_uid or t.id=teacher_uid
      order by case when t.account_id=teacher_uid then 0 else 1 end limit 1;
    if teacher_record is null then return false; end if;
    select exists(select 1 from public.academy_parent_links l
      join public.students s on s.id=l.student_id and s.academy_id=l.academy_id
      where l.parent_user_id=parent_uid and l.consent_status='approved'
        and s.teacher_id=teacher_record and lower(coalesce(s.status,'active'))='active') into assigned;
    return coalesce(assigned,false);
  end if;

  if (r_one='parent' and r_two in ('admin','owner')) or (r_two='parent' and r_one in ('admin','owner')) then
    if r_one='parent' then parent_uid:=p_one; admin_uid:=p_two; else parent_uid:=p_two; admin_uid:=p_one; end if;
    if auth.uid() not in (parent_uid,admin_uid) then return false; end if;
    select exists(select 1 from public.academy_parent_links l join public.academy_members m
      on m.academy_id=l.academy_id and m.user_id=admin_uid and m.role in ('owner','admin') and m.status='active'
      where l.parent_user_id=parent_uid and l.consent_status='approved') into assigned;
    return coalesce(assigned,false);
  end if;

  if r_one='student' and r_two='teacher' then student_uid:=p_one; teacher_uid:=p_two;
  elsif r_two='student' and r_one='teacher' then student_uid:=p_two; teacher_uid:=p_one;
  elsif (r_one='admin' and p_two=auth.uid()) or (r_two='admin' and p_one=auth.uid()) then return auth.uid() in (p_one,p_two);
  else return false; end if;
  if auth.uid() not in (student_uid,teacher_uid) then return false; end if;
  select id into student_record from public.students where account_id=student_uid limit 1;
  select id into teacher_record from public.teachers where account_id=teacher_uid limit 1;
  if to_regclass('public.teacher_student_assignments') is not null then
    execute 'select exists(select 1 from public.teacher_student_assignments a where a.active is true and a.start_date<=current_date and (a.end_date is null or a.end_date>=current_date) and a.student_id in ($1,$2) and a.teacher_id in ($3,$4))'
      into assigned using student_record,student_uid,teacher_record,teacher_uid;
  end if;
  if not assigned and student_record is not null and teacher_record is not null then
    execute 'select exists(select 1 from public.students s where s.id=$1 and s.teacher_id=$2 and lower(coalesce(s.status,''active''))=''active'')'
      into assigned using student_record,teacher_record;
  end if;
  if not assigned and to_regclass('public.student_enrollments') is not null then
    execute 'select exists(select 1 from public.student_enrollments e where e.student_id=$1 and e.teacher_id=$2 and lower(e.status)=''active'')'
      into assigned using student_uid,teacher_uid;
  end if;
  if not assigned and to_regclass('public.class_schedule') is not null then
    execute 'select exists(select 1 from public.class_schedule s where s.student_id=$1 and s.teacher_id=$2 and lower(s.status) in (''scheduled'',''active''))'
      into assigned using student_uid,teacher_uid;
  end if;
  return coalesce(assigned,false);
end; $$;
revoke all on function public.academy_private_pair_allowed(uuid,uuid) from public,anon;
grant execute on function public.academy_private_pair_allowed(uuid,uuid) to authenticated;

create or replace function public.academy_open_private_conversation(p_other_user uuid)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare a uuid; b uuid; thread_id uuid; v_academy_id uuid;
begin
  if auth.uid() is null or p_other_user is null or p_other_user=auth.uid() then raise exception 'Invalid chat contact'; end if;
  if not public.academy_private_pair_allowed(auth.uid(),p_other_user) then
    raise exception 'You are not allowed to message this account. Check the active parent consent or teacher assignment.';
  end if;
  select l.academy_id into v_academy_id
  from public.academy_parent_links l join public.students s on s.id=l.student_id and s.academy_id=l.academy_id
  join public.teachers t on t.id=s.teacher_id
  where l.parent_user_id in (auth.uid(),p_other_user) and l.consent_status='approved'
    and (t.account_id in (auth.uid(),p_other_user) or t.id in (auth.uid(),p_other_user))
  order by l.created_at desc limit 1;
  if v_academy_id is null then
    select m.academy_id into v_academy_id from public.academy_members m
    where m.user_id=auth.uid() and m.status='active'
    order by case when m.role in ('owner','admin') then 0 else 1 end limit 1;
  end if;
  if auth.uid()<p_other_user then a:=auth.uid(); b:=p_other_user; else a:=p_other_user; b:=auth.uid(); end if;
  insert into public.academy_private_conversations(user_one,user_two,created_by,academy_id)
  values(a,b,auth.uid(),v_academy_id)
  on conflict(user_one,user_two) do update set user_one=excluded.user_one
  returning id into thread_id;
  return thread_id;
end; $$;
revoke all on function public.academy_open_private_conversation(uuid) from public,anon;
grant execute on function public.academy_open_private_conversation(uuid) to authenticated;
