REVOKE EXECUTE ON FUNCTION public.current_academy_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_academy_id() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.has_academy_role(uuid, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_academy_role(uuid, text[]) TO authenticated, service_role;
