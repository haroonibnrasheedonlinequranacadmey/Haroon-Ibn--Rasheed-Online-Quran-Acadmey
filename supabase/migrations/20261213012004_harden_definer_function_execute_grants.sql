-- Remove browser/public EXECUTE access from trigger-only functions.
REVOKE ALL ON FUNCTION public.prevent_recurring_class_overlap() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_academy_membership_roles() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_academy_tenant_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_role() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.academy_private_touch_conversation() FROM PUBLIC, anon, authenticated;

-- Payment review must only be callable by the trusted server-side Edge Function.
REVOKE ALL ON FUNCTION public.review_academy_payment(uuid, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_academy_payment(uuid, boolean, text) TO service_role;

-- Teacher-only RPCs must never be callable by anonymous visitors.
REVOKE EXECUTE ON FUNCTION public.add_teacher_message(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.add_teacher_message(uuid, text) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.create_teacher_conversation(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_teacher_conversation(text, text, text, text) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.delete_teacher_message(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_teacher_message(uuid, text) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.get_teacher_messages(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_teacher_messages(uuid) TO authenticated, service_role;

-- Role checks are restricted to authenticated application paths.
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.is_platform_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_platform_super_admin() TO authenticated, service_role;
