REVOKE EXECUTE ON FUNCTION public.review_academy_payment(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_academy_payment(uuid, boolean, text) TO authenticated, service_role;
