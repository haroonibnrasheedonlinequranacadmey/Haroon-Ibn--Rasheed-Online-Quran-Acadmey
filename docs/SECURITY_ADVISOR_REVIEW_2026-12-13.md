# Security Advisor Review — 2026-12-13

## Safe cleanup completed

- Removed exact duplicate permissive RLS policies where table, command, role, USING and WITH CHECK expressions were identical. This did not change effective access.
- Removed the broad public `TRUE` read policy on `site_content`; the existing public policy exposes active site content only, while tenant domain scoping remains restrictive.
- Removed legacy profile-role-only admin policies from tenant tables where both `tenant_member_scope` (restrictive) and `tenant_owner_admin_manage` (permissive) are present. Owner/admin membership is now the tenant-level admin path; platform super-admin access remains.
- Removed legacy class-schedule and teacher-student-assignment admin policies that were superseded by tenant owner/admin management.
- The current academy's admin profile has an active owner/admin membership. Owner access to students, teachers, schedules, payments, salaries and site settings was rechecked in a rollback-only authenticated transaction.
- The two RLS-enabled tables without policies (`academy_registration_attempts` and `account_credentials`) remain intentionally locked down. Legacy plaintext credentials were already nulled and table access revoked.

## Deliberately retained

- Public contact/conversation RPCs remain executable where required by the public website; they use token-bound conversation access.
- SECURITY DEFINER helpers used by RLS, storage policies, parent consent, private messaging, payment review, financial reporting and usage reporting remain granted to authenticated users only where needed. Trigger-only functions remain revoked from client roles.
- Role-specific SELECT policies for teachers, students, parents and public website content remain. Multiple permissive-policy warnings still need careful per-table review because these policies have distinct purposes and are intersected by restrictive tenant policies.
- Unused-index INFO findings were not acted on without workload evidence.
- Leaked-password protection is a hosted Supabase Auth security setting; it is not exposed by the connected database migration interface and remains a dashboard setting to enable.

## Validation

- Exact duplicate policy groups were reduced to zero after the cleanup.
- Owner/admin access smoke tests passed after policy changes.
- No student, teacher, payment, salary or other business rows were modified by the cleanup.

## Final advisor snapshot after leave/reschedule additions

- Unindexed foreign keys: **0** after adding the index for `teacher_class_sessions.rescheduled_by`.
- Multiple permissive policies: **63** (distinct public/role/platform policies retained for table-by-table review).
- SECURITY DEFINER executable warnings: **4 anon** and **31 authenticated**; public contact endpoints and authenticated RLS/application RPCs are retained with authorization checks where required.
- RLS-enabled tables without policies: **2**, intentionally locked down.
- Unused-index INFO findings: **54**; no indexes were dropped without workload evidence.
- Leaked-password protection: **1 hosted Auth setting** remains to be enabled in the Supabase Dashboard.
