-- Enforce private academy storage quota and track storage usage by academy.
create or replace function public.can_access_academy_private_file(p_academy_id uuid,p_record_id text)
returns boolean language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_uid uuid:=auth.uid();
begin
 if v_uid is null or p_academy_id is null or coalesce(p_record_id,'')='' then return false; end if;
 if public.is_platform_super_admin() then return true; end if;
 if public.has_academy_role(p_academy_id,array['owner','admin']) then return true; end if;
 if public.has_academy_role(p_academy_id,array['student'])
  and exists(select 1 from public.students s where s.academy_id=p_academy_id and s.id::text=p_record_id and coalesce(s.user_id,s.account_id)=v_uid) then return true; end if;
 if public.has_academy_role(p_academy_id,array['teacher'])
  and exists(select 1 from public.teachers t where t.academy_id=p_academy_id and t.id::text=p_record_id and t.account_id=v_uid) then return true; end if;
 if public.has_academy_role(p_academy_id,array['parent'])
  and exists(select 1 from public.academy_parent_links l where l.academy_id=p_academy_id and l.student_id::text=p_record_id
   and l.parent_user_id=v_uid and l.consent_status='approved') then return true; end if;
 return false;
end; $$;

create or replace function public.refresh_academy_storage_usage(p_academy_id uuid)
returns bigint language plpgsql security definer set search_path=public,storage,pg_temp as $$
declare v_used bigint;
begin
 if p_academy_id is null then return 0; end if;
 select coalesce(sum(case when o.metadata->>'size' ~ '^[0-9]+$' then (o.metadata->>'size')::bigint else 0 end),0)
 into v_used from storage.objects o where o.bucket_id='academy-private' and (storage.foldername(o.name))[1]=p_academy_id::text;
 insert into public.academy_usage(academy_id,students_count,teachers_count,admins_count,storage_used_bytes,measured_at)
 values(p_academy_id,0,0,0,v_used,now())
 on conflict(academy_id) do update set storage_used_bytes=excluded.storage_used_bytes,measured_at=excluded.measured_at;
 return v_used;
end; $$;
revoke all on function public.refresh_academy_storage_usage(uuid) from public,anon,authenticated;

create or replace function public.enforce_academy_private_storage_quota()
returns trigger language plpgsql security definer set search_path=public,storage,pg_temp as $$
declare
 v_academy_text text; v_old_academy_text text; v_record_id text; v_academy_id uuid; v_old_academy_id uuid;
 v_new_size bigint; v_old_size bigint:=0; v_used bigint:=0; v_limit_mb bigint; v_limit_bytes bigint;
 v_features jsonb; v_plan_name text; v_has_plan boolean:=false;
begin
 if new.bucket_id is distinct from 'academy-private' then return new; end if;
 v_academy_text:=(storage.foldername(new.name))[1]; v_record_id:=(storage.foldername(new.name))[2];
 if v_academy_text is null or v_academy_text !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
  raise exception 'Private academy files must be stored under an academy UUID folder';
 end if;
 v_academy_id:=v_academy_text::uuid;
 if not public.can_access_academy_private_file(v_academy_id,v_record_id) then
  raise exception 'You do not have permission to upload to this academy folder' using errcode='42501';
 end if;
 if coalesce(new.metadata->>'size','') !~ '^[0-9]+$' then raise exception 'File size metadata is required for academy storage quota checks'; end if;
 v_new_size:=(new.metadata->>'size')::bigint;
 if v_new_size>10485760 then raise exception 'Private academy files are limited to 10 MB each'; end if;
 select p.storage_limit_mb,s.custom_features,p.name into v_limit_mb,v_features,v_plan_name
 from public.academy_subscriptions s join public.subscription_plans p on p.id=s.plan_id
 where s.academy_id=v_academy_id and s.status in ('trial','active','grace_period')
 order by s.updated_at desc,s.starts_at desc limit 1;
 v_has_plan:=found;
 if not v_has_plan then raise exception 'No active academy subscription is available for storage uploads'; end if;
 if tg_op='UPDATE' then
  v_old_academy_text:=(storage.foldername(old.name))[1];
  if v_old_academy_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then v_old_academy_id:=v_old_academy_text::uuid; end if;
  if old.metadata->>'size' ~ '^[0-9]+$' then v_old_size:=(old.metadata->>'size')::bigint; end if;
  if v_old_academy_id=v_academy_id and v_new_size<=v_old_size then return new; end if;
 end if;
 if coalesce(v_features->>'legacy_unlimited','false')='true' or v_limit_mb is null then return new; end if;
 v_limit_bytes:=v_limit_mb*1024*1024;
 perform pg_advisory_xact_lock(hashtext(v_academy_id::text));
 select coalesce(sum(case when o.metadata->>'size' ~ '^[0-9]+$' then (o.metadata->>'size')::bigint else 0 end),0)
 into v_used from storage.objects o where o.bucket_id='academy-private'
  and (storage.foldername(o.name))[1]=v_academy_text and (tg_op<>'UPDATE' or o.id<>new.id);
 if v_used+v_new_size>v_limit_bytes then
  raise exception 'Academy storage quota exceeded. Used % MB of % MB.',round(v_used/1048576.0,2),v_limit_mb;
 end if;
 return new;
end; $$;
revoke all on function public.enforce_academy_private_storage_quota() from public,anon,authenticated;

create or replace function public.refresh_academy_storage_usage_from_object()
returns trigger language plpgsql security definer set search_path=public,storage,pg_temp as $$
declare v_old_text text; v_new_text text; v_old_id uuid; v_new_id uuid;
begin
 if tg_op in ('UPDATE','DELETE') then
  v_old_text:=(storage.foldername(old.name))[1];
  if old.bucket_id='academy-private' and v_old_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
   v_old_id:=v_old_text::uuid; perform public.refresh_academy_storage_usage(v_old_id);
  end if;
 end if;
 if tg_op in ('INSERT','UPDATE') then
  v_new_text:=(storage.foldername(new.name))[1];
  if new.bucket_id='academy-private' and v_new_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
   v_new_id:=v_new_text::uuid;
   if v_new_id is distinct from v_old_id then perform public.refresh_academy_storage_usage(v_new_id);
   elsif tg_op='INSERT' then perform public.refresh_academy_storage_usage(v_new_id); end if;
  end if;
 end if;
 if tg_op='DELETE' then return old; else return new; end if;
end; $$;
revoke all on function public.refresh_academy_storage_usage_from_object() from public,anon,authenticated;

drop trigger if exists trg_enforce_academy_private_storage_quota on storage.objects;
create trigger trg_enforce_academy_private_storage_quota before insert or update of bucket_id,name,metadata
 on storage.objects for each row execute function public.enforce_academy_private_storage_quota();
drop trigger if exists trg_refresh_academy_storage_usage on storage.objects;
create trigger trg_refresh_academy_storage_usage after insert or update or delete
 on storage.objects for each row execute function public.refresh_academy_storage_usage_from_object();

create or replace function public.get_academy_storage_usage(p_academy_id uuid)
returns jsonb language plpgsql security definer set search_path=public,storage,pg_temp as $$
declare v_uid uuid:=auth.uid(); v_used bigint; v_limit_mb bigint; v_features jsonb; v_plan_name text; v_unlimited boolean:=false; v_limit_bytes bigint;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_academy_id is null or (not public.is_platform_super_admin() and not public.has_academy_role(p_academy_id,array['owner','admin']::text[])) then
  raise exception 'Academy owner/admin permission required' using errcode='42501';
 end if;
 select p.storage_limit_mb,s.custom_features,p.name into v_limit_mb,v_features,v_plan_name
 from public.academy_subscriptions s join public.subscription_plans p on p.id=s.plan_id
 where s.academy_id=p_academy_id and s.status in ('trial','active','grace_period')
 order by s.updated_at desc,s.starts_at desc limit 1;
 if not found then raise exception 'No active academy subscription was found'; end if;
 v_unlimited:=coalesce(v_features->>'legacy_unlimited','false')='true' or v_limit_mb is null;
 v_used:=public.refresh_academy_storage_usage(p_academy_id);
 if not v_unlimited then v_limit_bytes:=v_limit_mb*1024*1024; end if;
 return jsonb_build_object('academy_id',p_academy_id,'plan_name',v_plan_name,'storage_used_bytes',v_used,
  'storage_used_mb',round(v_used/1048576.0,2),'storage_limit_mb',case when v_unlimited then null else v_limit_mb end,
  'storage_limit_bytes',v_limit_bytes,'is_unlimited',v_unlimited,
  'usage_percent',case when v_unlimited or v_limit_bytes=0 then null else round((v_used::numeric/v_limit_bytes)*100,2) end,
  'file_size_limit_bytes',10485760);
end; $$;
revoke all on function public.get_academy_storage_usage(uuid) from public,anon;
grant execute on function public.get_academy_storage_usage(uuid) to authenticated;
