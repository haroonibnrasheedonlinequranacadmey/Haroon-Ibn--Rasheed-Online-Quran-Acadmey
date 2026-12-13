-- Preserve account metadata but erase legacy plaintext password values.
-- Passwords must be managed exclusively by Supabase Auth reset/invitation flows.
alter table public.account_credentials alter column password drop not null;
update public.account_credentials set password=null where password is not null;

drop policy if exists "Admins can delete account credentials" on public.account_credentials;
drop policy if exists "Admins can insert account credentials" on public.account_credentials;
drop policy if exists "Admins can update account credentials" on public.account_credentials;
drop policy if exists "Admins can view account credentials" on public.account_credentials;

revoke all on table public.account_credentials from anon,authenticated;
