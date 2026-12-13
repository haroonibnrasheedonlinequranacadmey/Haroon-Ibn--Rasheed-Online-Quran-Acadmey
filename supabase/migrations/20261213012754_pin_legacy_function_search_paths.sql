ALTER FUNCTION public.get_video_comment_count(uuid) SET search_path = pg_catalog, public, pg_temp;
ALTER FUNCTION public.get_video_reaction_counts(uuid) SET search_path = pg_catalog, public, pg_temp;
ALTER FUNCTION public.update_blog_videos_updated_at() SET search_path = pg_catalog, public, pg_temp;
ALTER FUNCTION public.update_student_payments_updated_at() SET search_path = pg_catalog, public, pg_temp;
ALTER FUNCTION public.update_teacher_salaries_updated_at() SET search_path = pg_catalog, public, pg_temp;
