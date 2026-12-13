-- Prevent tenant owners from changing platform-controlled lifecycle fields
-- or creating/promoting additional owner memberships.
create or replace function public.protect_academy_tenant_fields()
returns trigger
language plpgsql
security definer
set search_path=public,pg_temp
as $function$
begin
  if not public.is_platform_super_admin() and coalesce(auth.role(),'') <> 'service_role' then
    new.id:=old.id;
    new.slug:=old.slug;
    new.status:=old.status;
    new.owner_email:=old.owner_email;
    new.created_at:=old.created_at;
  end if;
  new.updated_at:=now();
  return new;
end;
$function$;

drop trigger if exists trg_protect_academy_tenant_fields on public.academies;
create trigger trg_protect_academy_tenant_fields
before update on public.academies
for each row execute function public.protect_academy_tenant_fields();

create or replace function public.protect_academy_membership_roles()
returns trigger
language plpgsql
security definer
set search_path=public,pg_temp
as $function$
begin
  if not public.is_platform_super_admin() and coalesce(auth.role(),'') <> 'service_role' then
    if tg_op='INSERT' and new.role='owner' then
      raise exception 'Only a platform administrator can create an academy owner membership' using errcode='42501';
    end if;
    if tg_op='UPDATE' then
      if new.academy_id is distinct from old.academy_id or new.user_id is distinct from old.user_id then
        raise exception 'Academy membership identity cannot be changed' using errcode='42501';
      end if;
      if new.role='owner' and old.role<>'owner' then
        raise exception 'Only a platform administrator can promote an academy owner' using errcode='42501';
      end if;
    end if;
  end if;
  return new;
end;
$function$;

drop trigger if exists trg_protect_academy_membership_roles on public.academy_members;
create trigger trg_protect_academy_membership_roles
before insert or update on public.academy_members
for each row execute function public.protect_academy_membership_roles();

revoke all on function public.protect_academy_tenant_fields() from public;
revoke all on function public.protect_academy_membership_roles() from public;
