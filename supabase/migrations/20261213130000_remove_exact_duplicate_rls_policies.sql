-- Remove only policies proven to be exact duplicates. This does not change effective access.
drop policy if exists public_submit_admission on public.admissions;

drop policy if exists admin_full_access on public.conversations;
drop policy if exists admin_full_access on public.courses;
drop policy if exists admin_full_access on public.faqs;
drop policy if exists admin_full_access on public.fees;
drop policy if exists admin_full_access on public.messages;
drop policy if exists admin_full_access on public.payment_methods;
drop policy if exists admin_full_access on public.site_content;
drop policy if exists admin_full_access on public.site_settings;
drop policy if exists admin_full_access on public.students;
drop policy if exists admin_full_access on public.teachers;
drop policy if exists admin_full_access on public.testimonials;

drop policy if exists admin_full_access on public.notifications;
drop policy if exists user_own_records on public.notifications;
drop policy if exists profiles_self on public.profiles;

-- A broad public TRUE policy made inactive site content visible. The existing
-- public_read_site_content policy already exposes only active content.
drop policy if exists content_public_read on public.site_content;