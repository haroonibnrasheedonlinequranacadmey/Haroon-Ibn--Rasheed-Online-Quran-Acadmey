create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path=public,pg_temp
as $function$
begin
  if tg_op='UPDATE'
     and new.role is distinct from old.role
     and coalesce(auth.role(),'') <> 'service_role'
     and not public.is_admin() then
    new.role:=old.role;
  end if;

  if new.role not in ('admin','teacher','student') then
    new.role:=old.role;
  end if;

  return new;
end;
$function$;
