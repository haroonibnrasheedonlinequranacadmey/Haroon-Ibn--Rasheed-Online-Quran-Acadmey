# Multi-Tenant Quran Academy SaaS — Implementation Status

## Scope and environment

- Repository: `haroonibnrasheedonlinequranacadmey/Haroon-Ibn--Rasheed-Online-Quran-Acadmey`
- Development branch: `feat/multi-academy-saas`
- Production branch: `main` (not modified)
- Supabase project: `olxytsmwqkrrnutsegtr`
- No second Supabase project was created or used.

## Implemented in the development branch

### Database foundation

- Added the academy, membership, platform administrator, academy settings, subscription plans, subscriptions, payments, invitations, usage, audit, global course, teacher availability, parent link and academy domain tables.
- Seeded the existing Haroon Ibn Rasheed Online Quran Academy as the first tenant.
- Seeded the existing platform owner account as the platform administrator and first-tenant owner.
- Added `academy_id` to 32 existing operational/content tables and backfilled every existing row to the first tenant.
- Added tenant indexes and foreign keys.
- Added tenant authorization helpers: `is_platform_super_admin()`, `has_academy_role()`, `current_academy_id()` and `public_academy_id()`.
- Added restrictive tenant-scope RLS policies to all 32 legacy tenant tables. Existing role-specific and public-content policies remain in place but are now intersected with the tenant scope.
- Added server-managed membership provisioning; tenant owners cannot directly mint owner memberships.
- Added triggers protecting platform-controlled academy lifecycle fields and owner-role escalation.
- Changed new public Auth signups to default to the least-privileged `student` profile role.

### Subscriptions and payment review

- Added configurable monthly/yearly pricing, student/teacher/admin/storage limits, features, duration, grace period and activation state to subscription plans.
- Added subscription lifecycle fields and custom tenant limit overrides.
- Added a secure payment review RPC. Only a platform administrator can verify/reject pending payments; verification activates the linked subscription and writes an audit event.
- Added a registration rate-limit table and service-role-only rate-limit RPC.

### Server-side functions deployed

- `register-academy` — public registration endpoint; validates inputs, checks public plans, applies database-backed rate limits, creates a Supabase Auth signup and first owner membership, and initializes tenant settings/subscription/usage.
- `platform-invite-owner` — platform-admin-only owner invitation.
- `academy-invite-member` — tenant owner/admin invitation for teachers and students, with subscription status and plan-limit checks.
- Existing `create-portal-user` function was not replaced.

### User interfaces added

- `platform-admin/login.html` and `platform-admin/dashboard.html`: protected platform admin entry, academy creation, owner invitation, plan creation/edit/activation, subscription assignment, payment review, overview and audit list.
- `academy-owner/register.html`: public academy registration form with plan selection and email verification flow.
- `academy-owner/login.html` and `academy-owner/dashboard.html`: tenant owner workspace, setup wizard, branding editor, tenant-filtered statistics, teacher/student invitation and manual payment submission.
- Replaced the old account-credentials UI with a secure invitation flow. It no longer reads, stores, displays or copies passwords.
- Added a protected entry point from the existing admin dashboard to the platform control panel.

## Applied Supabase migrations

1. `lock_down_public_signup_role`
2. `multi_tenant_foundation`
3. `secure_payment_review`
4. `enforce_tenant_rls_existing_tables`
5. `allow_service_role_profile_updates`
6. `protect_tenant_admin_fields`
7. `lock_legacy_credentials_table`
8. `registration_rate_limit`
9. `server_managed_memberships`

## Verification performed

- Confirmed the configured Supabase project reference matches `olxytsmwqkrrnutsegtr`.
- Confirmed 1 first-tenant academy, 1 active platform-admin account, and 11 active first-tenant memberships.
- Confirmed existing tenant records remain present: 2 students, 10 teachers, 8 courses, 3 recurring class schedules, 11 class-access rows, 34 messages, 82 site settings and other existing content.
- Checked all 32 tenant-owned tables: zero rows have a null `academy_id`.
- Confirmed 32 restrictive authenticated tenant-scope policies, 32 restrictive anonymous-domain-scope policies and 32 owner/admin tenant-management policies.
- Simulated a second tenant and owner inside a rolled-back database transaction. That owner saw only its own academy/settings and zero first-tenant student rows.
- Simulated cross-tenant branding writes: own-tenant update succeeded; cross-tenant update affected zero rows.
- Confirmed anonymous public access resolved to the original academy domain: 8 public courses were visible and private student rows were not visible.
- Confirmed tenant owners cannot change platform-controlled academy status or slug.
- Confirmed legacy `account_credentials` is no longer readable by `anon` or `authenticated`.
- Confirmed all three new Edge Functions are deployed and active.
- Confirmed the development branch is ahead of `main`; `main` remains unchanged.

## Not yet complete / not yet verified

- The registration and invitation email flows have not been end-to-end tested with a real recipient. Supabase Auth email/SMTP and allowed redirect URLs must be confirmed in project settings.
- The two-tenant security test used a temporary tenant and transaction rollback, not two separate real sign-in accounts.
- The existing admin/teacher/student pages have not all been converted to load tenant branding and filter every workflow by the selected academy.
- The new owner workspace is a first functional control surface, not yet a replacement for every legacy management page.
- Teacher-specific calendars, slot availability, holiday/break rules and database-level overlap prevention are not yet complete.
- Parent invitation/linking and the full parent portal are not yet complete.
- Custom-domain verification and public tenant-domain routing UI are not yet complete. The domain registry and lookup helper are present.
- Tenant-specific private storage buckets/paths, proof uploads and storage RLS are not yet complete.
- Scheduled subscription expiry, grace reminders, automated suspension jobs, MRR reporting and payment gateway integration are not yet complete.
- Browser-based responsive and regression testing of all legacy Quran, Little Muslim Learners and Mishkat Al-Bayan pages remains outstanding.
- No pull request was merged and no production deployment was performed.

## Legacy plaintext password cleanup

The old `account_credentials` table had two non-null password values. Its browser access and RLS policies have been disabled, and the old page was replaced with secure invitations. The password values themselves have **not** been erased because that irreversible data cleanup was blocked pending explicit authorization. No application UI can read them.

## Access paths after deployment

- Platform Super Admin: `/platform-admin/login.html`
- Academy owner registration: `/academy-owner/register.html`
- Academy owner login: `/academy-owner/login.html`

These files are on the development branch only. They will not appear on the live GitHub Pages site until a reviewed deployment/merge is performed.
