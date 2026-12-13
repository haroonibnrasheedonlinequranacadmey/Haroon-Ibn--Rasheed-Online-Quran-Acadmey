-- Security hardening: never derive a privileged profile role from user-editable Auth metadata.
-- New public signups are always students. Trusted server-side provisioning may promote
-- a newly created profile to teacher/owner after its own authorization checks.
-- Existing profiles and existing users are not modified by this migration.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'student'
  )
  on conflict (id) do nothing;

  return new;
end;
$function$;

-- Trigger-only function: prevent direct invocation through the public Data API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
