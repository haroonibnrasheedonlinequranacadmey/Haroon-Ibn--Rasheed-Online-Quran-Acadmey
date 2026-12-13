REVOKE ALL ON public.academy_members FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.academy_members FROM authenticated;
GRANT SELECT ON public.academy_members TO authenticated;
