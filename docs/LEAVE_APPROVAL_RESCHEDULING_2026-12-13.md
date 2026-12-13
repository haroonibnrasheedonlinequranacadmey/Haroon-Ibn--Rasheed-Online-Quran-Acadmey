# Leave Approval & Class Rescheduling — 2026-12-13

- Academy owners/admins review teacher leave requests through a role-checked RPC. Approval marks existing upcoming sessions during the leave dates as `on_leave`; rejection leaves sessions unchanged.
- The existing student/other leave register uses a separate role-checked review RPC and marks matching upcoming sessions as `on_leave` when approved.
- Added reschedule audit fields to teacher class sessions: original date, prior date, timestamp, actor, note and status note.
- Added an admin Reschedule Sessions page for future `on_leave` and `cancelled` sessions.
- The reschedule RPC verifies academy owner/admin permission, future date, teacher/student record links, approved leave, academy/teacher holidays, teacher availability windows, teacher overlap and student overlap before moving a session.
- The recurring class schedule is not changed; only the individual session date is moved. The old date and reschedule actor/note remain in the session audit fields.
- Parent portal now displays upcoming, On Leave, Cancelled and rescheduled sessions with the prior date and admin note. Only parents with an approved child-link consent request receive the overview.
- Rollback-only test: an approved teacher leave marked its affected session On Leave; the session was moved to a future date and retained audit fields; a student leave marked three upcoming sessions On Leave. All test rows and session updates were rolled back. Existing session status/date and leave tables were verified unchanged after the test.
