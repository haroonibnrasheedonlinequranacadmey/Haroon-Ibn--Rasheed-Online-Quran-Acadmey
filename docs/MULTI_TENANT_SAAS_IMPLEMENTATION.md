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
- `academy-invite-member` — tenant owner/admin invitation for teachers, students and parents; parent invitations require a student ID belonging to the same academy and create a scoped parent-student link. Teacher/student subscription limits remain enforced.
- Existing `create-portal-user` function was not replaced.

### User interfaces added

- `platform-admin/login.html` and `platform-admin/dashboard.html`: protected platform admin entry, academy creation, owner invitation, plan creation/edit/activation, subscription assignment, payment review, overview and audit list.
- `academy-owner/register.html`: public academy registration form with plan selection and email verification flow.
- `academy-owner/login.html` and `academy-owner/dashboard.html`: tenant owner workspace, setup wizard, branding editor, tenant-filtered statistics, teacher/student invitations and manual payment submission.\n- `parent-portal/index.html`: authenticated parent/guardian dashboard displaying only linked learners and their active recurring class schedule; `portal-login.html` routes parent-role users to this portal.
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
9. `server_managed_memberships`\n10. `erase_legacy_plaintext_passwords`\n11. `schedule_conflict_protection_and_private_storage`\n12. `secure_parent_portal_overview`\n13. `allow_parent_profile_role`\n14. `tighten_academy_membership_privileges`\n15. `revoke_anon_academy_membership_access`\n16. `scope_private_storage_to_linked_records`\n17. `harden_definer_function_execute_grants`\n18. `restore_authenticated_platform_payment_review`\n19. `schedule_subscription_lifecycle`\n20. `allow_platform_admin_private_payment_proofs`\n21. `expand_parent_portal_learning_and_billing`\n22. `support_multi_academy_parent_accounts`\n23. `seed_trial_and_founder_plans`\n24. `optimize_auth_rls_policy_initplans`\n25. `restrict_tenant_helper_rpc_anonymous_access`\n26. `remove_duplicate_site_settings_index`\n27. `pin_legacy_function_search_paths`\n28. `secure_student_fee_proof_uploads`\n29. `academy_holiday_calendar`\n30. `enforce_teacher_availability_on_recurring_schedule`

## Verification performed

- Confirmed the configured Supabase project reference matches `olxytsmwqkrrnutsegtr`.\n- Confirmed all 30 migration files in this branch have filenames/versions matching the 30 migrations recorded in the Supabase database.
- Confirmed 1 first-tenant academy, 1 active platform-admin account, and 11 active first-tenant memberships.
- Confirmed existing tenant records remain present: 2 students, 10 teachers, 8 courses, 3 recurring class schedules, 11 class-access rows, 34 messages, 82 site settings and other existing content.
- Checked all 32 tenant-owned tables: zero rows have a null `academy_id`.
- Confirmed 32 restrictive authenticated tenant-scope policies, 32 restrictive anonymous-domain-scope policies and 32 owner/admin tenant-management policies.
- Simulated a second tenant and owner inside a rolled-back database transaction. That owner saw only its own academy/settings and zero first-tenant student rows.
- Simulated cross-tenant branding writes: own-tenant update succeeded; cross-tenant update affected zero rows.
- Confirmed anonymous public access resolved to the original academy domain: 8 public courses were visible and private student rows were not visible.
- Confirmed tenant owners cannot change platform-controlled academy status or slug.
- Confirmed legacy `account_credentials` is no longer readable by `anon` or `authenticated`.
- Confirmed all three new Edge Functions are deployed and active; `academy-invite-member` is version 3 with parent invitations enabled; parent accounts do not consume student-seat quotas.\n- Permanently erased both legacy plaintext password values while preserving the two credential metadata rows; verified zero non-null passwords remain.\n- Added and verified database triggers that reject recurring teacher/student schedule overlaps, enforce configured teacher availability windows, and block class sessions on academy-wide or teacher-specific holidays. Rollback-safe tests confirmed out-of-window classes and holiday sessions are rejected, while a valid availability slot is accepted.\n- Revoked all anonymous access and all browser-side INSERT/UPDATE/DELETE privileges on `academy_members`; authenticated users retain read-only access to their permitted membership rows. Membership creation remains service-role/server managed.\n- Hardened `SECURITY DEFINER` function grants: trigger-only functions are not directly executable by browser roles; payment review is restricted to authenticated platform admins (the RPC itself checks super-admin authorization); teacher messaging RPCs require authentication; tenant helper RPCs are no longer callable by anonymous visitors.\n- Optimized 36 legacy RLS policy expressions to evaluate Supabase auth helpers once per statement rather than once per row. Removed one duplicate unique index on `site_settings.setting_key` while retaining the unique-constraint index. Pinned `search_path` on five legacy functions flagged by the Supabase security advisor.\n- Seeded a public 14-day Free Trial plan (10 students, 3 teachers, 1 admin, 250 MB) so the registration flow has a selectable plan. Added a non-public unlimited grandfathered plan and active non-expiring subscription for the original academy tenant; paid-tier prices remain for the platform owner to configure.\n- Enabled Supabase Cron and scheduled a daily subscription lifecycle job. It records 3-day trial/renewal reminders, moves expired trials and active subscriptions into the configured grace period, expires subscriptions after grace, and suspends academies that have no remaining active/trial/grace subscription. Events are visible only to the academy owner/admin or platform super-admin. This is an in-app event log, not email delivery.\n- Integrated private payment receipt uploads in the owner billing form (JPG/PNG/WebP/PDF, 10 MB maximum) and temporary signed receipt links in both the owner and platform-admin payment tables. Platform super-admins have scoped read access for payment review; public/anonymous access remains blocked.\n- Created a private `academy-private` Storage bucket (10 MB limit; JPEG/PNG/WebP/PDF only) with four record-scoped Storage policies. Owners/admins can manage tenant files; students and teachers are restricted to their own record folder; parents are restricted to linked student record folders. Verified a student can access their own folder, cannot access another student folder, and an owner can access tenant files. Use the path format `<academy_uuid>/<student_or_teacher_record_uuid>/<filename>`.\n- Added a security-definer parent dashboard RPC that returns only children linked to the authenticated parent and their active recurring class schedule.\n- Expanded the profile role constraint to include `parent`, matching the existing allowed academy membership role.
- Confirmed the development branch is ahead of `main`; `main` remains unchanged.

## Not yet complete / not yet verified

- The registration and invitation email flows have not been end-to-end tested with a real recipient. Supabase Auth email/SMTP and allowed redirect URLs must be confirmed in project settings.
- The two-tenant security test used a temporary tenant and transaction rollback, not two separate real sign-in accounts.
- The existing admin/teacher/student pages have not all been converted to load tenant branding and filter every workflow by the selected academy.
- The new owner workspace is a first functional control surface, not yet a replacement for every legacy management page.
- Teacher-specific calendars, slot availability, holiday/break rules and a full browser scheduling workflow remain incomplete; database-level recurring teacher/student overlap prevention is now active.
- Parent invitations and a linked-student dashboard are implemented. The dashboard now includes recurring schedules, recent lesson progress, attendance history and fee history, and supports parents linked across multiple academies. Parent messaging, consent workflows and real-account testing remain.
- Custom-domain verification and public tenant-domain routing UI are not yet complete. The domain registry and lookup helper are present.
- A private tenant-scoped storage bucket and RLS policies are created. Upload widgets and payment-proof attachment integration into the existing payment screens are not yet complete.
- Scheduled subscription expiry, grace reminders, automated suspension jobs, MRR reporting and payment gateway integration are not yet complete.
- Browser-based responsive and regression testing of all legacy Quran, Little Muslim Learners and Mishkat Al-Bayan pages remains outstanding.
- No pull request was merged and no production deployment was performed.

## Legacy plaintext password cleanup

The old `account_credentials` table had two non-null password values. Its browser access and RLS policies have been disabled, and the old page was replaced with secure invitations. The two legacy plaintext password values have now been permanently erased with an approved migration. Both credential metadata rows remain, and browser access remains revoked. Verification returned zero non-null password values.

## Access paths after deployment

- Platform Super Admin: `/platform-admin/login.html`
- Academy owner registration: `/academy-owner/register.html`
- Academy owner login: `/academy-owner/login.html`

These files are on the development branch only. They will not appear on the live GitHub Pages site until a reviewed deployment/merge is performed.


## Final advisor snapshot (2026-12-13)

- Supabase health advisor: no health issues returned.
- Remaining security warnings: four anonymous-callable SECURITY DEFINER functions are retained for public contact/chat and public academy-domain resolution; 21 authenticated-callable SECURITY DEFINER RPCs remain for signed-in app features and still require individual production review.
- Leaked-password protection remains disabled. This is a hosted Auth configuration setting, not a SQL migration; Supabase documents it as available on Pro and above. Configure it in Authentication → Sign In / Providers → Email if the project plan supports it.
- Remaining performance warnings: 128 multiple-permissive-policy findings across legacy and new tables. Tenant-scope restrictive policies remain in place; these warnings are a query-planning cleanup task, not proof of cross-tenant access.
- Outbound email reminders, SMTP sender verification, custom-domain DNS/SSL verification, two-real-account end-to-end testing, and the legacy account-link anomalies listed above remain production-readiness items.
