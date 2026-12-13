# Recurring Class Session Generation — Local Timezone Guard

- The existing daily `academy-recurring-class-sessions-daily` cron remains scheduled at 00:30 UTC and generates a rolling 30-day window.
- The generator now compares each candidate date against the current date in that schedule's own timezone, so the cron's one-day lookback does not create sessions in the local past.
- Existing holiday and approved teacher/student leave exclusions remain active.
- The internal generator is service-role/cron only; academy owners/admins continue to use the role-checked public wrapper.
- Rollback-only validation generated no session whose class date was earlier than the schedule's local current date. The authenticated owner wrapper was also tested successfully and created no duplicate sessions.

- Added a student-only SELECT policy for class sessions. Authenticated student rollback test now sees the student's 81 own sessions and zero other students' sessions; teacher test sees 27 own sessions and zero other teachers' sessions.

- Teacher access acceptance test exposed that assigned students were linked through active class schedules rather than `students.teacher_id`. Teacher student lookup now includes students from active schedules, and the SELECT policy uses a narrowly scoped SECURITY DEFINER helper to avoid RLS recursion. Authenticated teacher test now sees exactly the one student assigned by schedule.
