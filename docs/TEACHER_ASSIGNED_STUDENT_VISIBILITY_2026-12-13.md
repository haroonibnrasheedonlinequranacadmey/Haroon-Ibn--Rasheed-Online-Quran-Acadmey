# Teacher Assigned-Student Visibility — 2026-12-13

- Teacher access now includes students linked by an active class schedule, not only the legacy `students.teacher_id` column.
- The RLS policy requires an active teacher membership and the SECURITY DEFINER helper checks the same academy, active teacher record and active schedule link.
- The helper is not executable by anon and is granted to authenticated users for the policy check.
- Teacher portal student lookup now fetches student IDs from the teacher's own active schedules and loads only those student records.
- Rollback-only acceptance test for an authenticated teacher showed 27 own sessions and one assigned student; no other academy/student records were visible.
