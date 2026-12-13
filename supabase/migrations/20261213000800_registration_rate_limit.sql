create table if not exists public.academy_registration_attempts (
 id bigint generated always as identity primary key,
 email_hash text not null,
 ip_hash text not null,
 created_at timestamptz not null default now()
);
create index if not exists idx_academy_registration_email_time on public.academy_registration_attempts(email_hash,created_at desc);
create index if not exists idx_academy_registration_ip_time on public.academy_registration_attempts(ip_hash,created_at desc);
alter table public.academy_registration_attempts enable row level security;
revoke all on table public.academy_registration_attempts from anon,authenticated;

create or replace function public.consume_academy_registration_attempt(
 p_email_hash text,
 p_ip_hash text
)
returns boolean
language plpgsql
security definer
set search_path=public,pg_temp
as $function$
declare email_attempts integer; ip_attempts integer;
begin
 if coalesce(auth.role(),'') <> 'service_role' then
   raise exception 'Service role required' using errcode='42501';
 end if;
 if p_email_hash is null or p_ip_hash is null or length(p_email_hash)<32 or length(p_ip_hash)<32 then
   return false;
 end if;
 perform pg_advisory_xact_lock(hashtext(p_email_hash),hashtext(p_ip_hash));
 select count(*) into email_attempts from public.academy_registration_attempts
 where email_hash=p_email_hash and created_at>now()-interval '1 hour';
 select count(*) into ip_attempts from public.academy_registration_attempts
 where ip_hash=p_ip_hash and created_at>now()-interval '1 hour';
 if email_attempts>=3 or ip_attempts>=8 then return false; end if;
 insert into public.academy_registration_attempts(email_hash,ip_hash) values(p_email_hash,p_ip_hash);
 delete from public.academy_registration_attempts where created_at<now()-interval '7 days';
 return true;
end;
$function$;
revoke all on function public.consume_academy_registration_attempt(text,text) from public,anon,authenticated;
grant execute on function public.consume_academy_registration_attempt(text,text) to service_role;
