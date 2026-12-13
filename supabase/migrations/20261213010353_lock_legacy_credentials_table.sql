-- Block all browser/API access to the legacy credentials table immediately.
-- The metadata rows remain intact; password values are not exposed by any UI.
drop policy if exists "Admins can delete account credentials" on public.account_credentials;
drop policy if exists "Admins can insert account credentials" on public.account_credentials;
drop policy if exists "Admins can update account credentials" on public.account_credentials;
drop policy if exists "Admins can view account credentials" on public.account_credentials;
revoke all on table public.account_credentials from anon,authenticated;
