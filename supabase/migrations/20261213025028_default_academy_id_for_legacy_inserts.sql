-- Fill academy_id only when a request omitted it.
-- Authenticated users resolve to their authorized active academy; anonymous
-- visitors resolve to the verified host's academy (or the original public site).
-- Service-role, postgres and SQL-editor operations are deliberately not guessed.

CREATE OR REPLACE FUNCTION public.assign_request_academy_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_role text;
BEGIN
  IF NEW.academy_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  BEGIN
    v_role := coalesce(
      nullif(current_setting('request.jwt.claim.role', true), ''),
      nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
    );
  EXCEPTION WHEN others THEN
    v_role := NULL;
  END;

  IF v_role NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF v_role = 'authenticated' THEN
    NEW.academy_id := public.current_academy_id();
  ELSE
    NEW.academy_id := public.public_academy_id();
  END IF;

  RETURN NEW;
END;
$function$;

DO $migration$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT table_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND column_name = 'academy_id'
      AND is_nullable = 'YES'
    ORDER BY table_name
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_assign_request_academy_id ON public.%I', r.table_name);
    EXECUTE format(
      'CREATE TRIGGER trg_assign_request_academy_id BEFORE INSERT ON public.%I FOR EACH ROW EXECUTE FUNCTION public.assign_request_academy_id()',
      r.table_name
    );
  END LOOP;
END;
$migration$;

REVOKE ALL ON FUNCTION public.assign_request_academy_id() FROM PUBLIC, anon, authenticated;
