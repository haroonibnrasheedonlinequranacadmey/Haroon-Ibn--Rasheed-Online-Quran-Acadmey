CREATE OR REPLACE FUNCTION public.validate_teacher_availability_for_schedule()
RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public,pg_temp
AS $$
DECLARE v_day text; v_weekday smallint; v_has_windows boolean;
BEGIN
  SELECT EXISTS(SELECT 1 FROM public.teacher_availability a WHERE a.academy_id=NEW.academy_id AND a.teacher_id=NEW.teacher_id) INTO v_has_windows;
  IF NOT v_has_windows THEN RETURN NEW; END IF;
  FOREACH v_day IN ARRAY NEW.class_days LOOP
    v_weekday:=CASE lower(trim(v_day))
      WHEN 'sunday' THEN 0 WHEN 'monday' THEN 1 WHEN 'tuesday' THEN 2
      WHEN 'wednesday' THEN 3 WHEN 'thursday' THEN 4 WHEN 'friday' THEN 5
      WHEN 'saturday' THEN 6 ELSE NULL END;
    IF v_weekday IS NULL THEN RAISE EXCEPTION 'Unsupported class day: %',v_day USING ERRCODE='23514'; END IF;
    IF NOT EXISTS(SELECT 1 FROM public.teacher_availability a
      WHERE a.academy_id=NEW.academy_id AND a.teacher_id=NEW.teacher_id AND a.weekday=v_weekday
        AND a.is_open=true AND a.start_time<=NEW.class_time
        AND a.end_time>=NEW.class_time+make_interval(mins=>NEW.duration_minutes)) THEN
      RAISE EXCEPTION 'Teacher is not available for % at % in the selected time zone',v_day,NEW.class_time USING ERRCODE='23514';
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_teacher_availability_for_schedule() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS trg_validate_teacher_availability_for_schedule ON public.class_schedules;
CREATE TRIGGER trg_validate_teacher_availability_for_schedule
BEFORE INSERT OR UPDATE OF academy_id,teacher_id,class_days,class_time,duration_minutes
ON public.class_schedules FOR EACH ROW EXECUTE FUNCTION public.validate_teacher_availability_for_schedule();
