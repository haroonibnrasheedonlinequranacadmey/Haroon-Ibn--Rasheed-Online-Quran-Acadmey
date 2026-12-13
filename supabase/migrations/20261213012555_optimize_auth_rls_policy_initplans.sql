DO $$
DECLARE p record; v_roles text; v_qual text; v_check text; v_stmt text;
BEGIN
  FOR p IN
    SELECT schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
    FROM pg_policies
    WHERE schemaname='public'
      AND (coalesce(qual,'') ~* 'auth\.(uid|role|jwt)\s*\('
        OR coalesce(with_check,'') ~* 'auth\.(uid|role|jwt)\s*\(')
  LOOP
    SELECT string_agg(CASE WHEN r::text='public' THEN 'PUBLIC' ELSE quote_ident(r::text) END,', ' ORDER BY r::text)
    INTO v_roles FROM unnest(p.roles) AS r;
    v_qual:=CASE WHEN p.qual IS NULL THEN NULL ELSE regexp_replace(p.qual,'auth\.(uid|role|jwt)\s*\(\)','(select auth.\1())','gi') END;
    v_check:=CASE WHEN p.with_check IS NULL THEN NULL ELSE regexp_replace(p.with_check,'auth\.(uid|role|jwt)\s*\(\)','(select auth.\1())','gi') END;
    EXECUTE format('DROP POLICY %I ON %I.%I',p.policyname,p.schemaname,p.tablename);
    v_stmt:=format('CREATE POLICY %I ON %I.%I AS %s FOR %s TO %s',p.policyname,p.schemaname,p.tablename,lower(p.permissive),p.cmd,v_roles);
    IF v_qual IS NOT NULL THEN v_stmt:=v_stmt||format(' USING (%s)',v_qual); END IF;
    IF v_check IS NOT NULL THEN v_stmt:=v_stmt||format(' WITH CHECK (%s)',v_check); END IF;
    EXECUTE v_stmt;
  END LOOP;
END $$;