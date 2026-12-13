-- Academy membership is server-managed. Browser clients may read their own membership
-- and platform admins' membership view, but cannot mint or alter memberships directly.
ALTER TABLE public.academy_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS academy_members_owner_manage ON public.academy_members;
DROP POLICY IF EXISTS academy_members_self_insert ON public.academy_members;
DROP POLICY IF EXISTS academy_members_self_update ON public.academy_members;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.academy_members FROM anon, authenticated;
GRANT SELECT ON public.academy_members TO authenticated;
