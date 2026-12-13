CREATE OR REPLACE FUNCTION public.can_access_academy_private_file(p_academy_id uuid, p_record_id text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL OR p_academy_id IS NULL OR coalesce(p_record_id,'') = '' THEN RETURN false; END IF;
  IF public.has_academy_role(p_academy_id, ARRAY['owner','admin']) THEN RETURN true; END IF;
  IF public.has_academy_role(p_academy_id, ARRAY['student'])
     AND EXISTS (SELECT 1 FROM public.students s WHERE s.academy_id=p_academy_id AND s.id::text=p_record_id AND s.user_id=v_uid) THEN RETURN true; END IF;
  IF public.has_academy_role(p_academy_id, ARRAY['teacher'])
     AND EXISTS (SELECT 1 FROM public.teachers t WHERE t.academy_id=p_academy_id AND t.id::text=p_record_id AND t.account_id=v_uid) THEN RETURN true; END IF;
  IF public.has_academy_role(p_academy_id, ARRAY['parent'])
     AND EXISTS (SELECT 1 FROM public.academy_parent_links l WHERE l.academy_id=p_academy_id AND l.student_id::text=p_record_id AND l.parent_user_id=v_uid) THEN RETURN true; END IF;
  RETURN false;
END;
$$;
REVOKE ALL ON FUNCTION public.can_access_academy_private_file(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_academy_private_file(uuid,text) TO authenticated;

DROP POLICY IF EXISTS academy_private_select ON storage.objects;
CREATE POLICY academy_private_select ON storage.objects FOR SELECT TO authenticated
USING (bucket_id='academy-private'
 AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 AND public.can_access_academy_private_file(((storage.foldername(name))[1])::uuid,(storage.foldername(name))[2]));

DROP POLICY IF EXISTS academy_private_insert ON storage.objects;
CREATE POLICY academy_private_insert ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id='academy-private'
 AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 AND public.can_access_academy_private_file(((storage.foldername(name))[1])::uuid,(storage.foldername(name))[2]));

DROP POLICY IF EXISTS academy_private_update ON storage.objects;
CREATE POLICY academy_private_update ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id='academy-private' AND owner_id=auth.uid()::text
 AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 AND public.can_access_academy_private_file(((storage.foldername(name))[1])::uuid,(storage.foldername(name))[2]))
WITH CHECK (bucket_id='academy-private' AND owner_id=auth.uid()::text
 AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 AND public.can_access_academy_private_file(((storage.foldername(name))[1])::uuid,(storage.foldername(name))[2]));

DROP POLICY IF EXISTS academy_private_delete ON storage.objects;
CREATE POLICY academy_private_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id='academy-private'
 AND public.can_access_academy_private_file(((storage.foldername(name))[1])::uuid,(storage.foldername(name))[2])
 AND (owner_id=auth.uid()::text OR public.has_academy_role(((storage.foldername(name))[1])::uuid,ARRAY['owner','admin'])));
