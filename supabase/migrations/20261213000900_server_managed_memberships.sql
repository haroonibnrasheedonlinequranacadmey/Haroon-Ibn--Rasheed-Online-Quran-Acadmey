-- Academy members are provisioned through server-side invitation functions.
-- Owners can read their roster, but cannot directly mint memberships or assign roles.
drop policy if exists academy_members_owner_manage on public.academy_members;
