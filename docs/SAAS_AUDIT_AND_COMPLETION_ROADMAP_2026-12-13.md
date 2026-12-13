# SaaS audit and completion roadmap — 2026-12-13

This audit was prepared against the live repository and existing Supabase project. It supersedes contradictory historical deployment statements in MULTI_TENANT_SAAS_IMPLEMENTATION.md where noted.

## Verified environment

- Repository: `haroonibnrasheedonlinequranacadmey/Haroon-Ibn--Rasheed-Online-Quran-Acadmey`
- Production branch: `main`
- Main commit after SaaS foundation merge: `d4a20da2ced4bd166e0cfcb87304d5265a03a497`
- Merged PR: #8, merged 2026-12-13 02:03 UTC.
- Existing Supabase project: `olxytsmwqkrrnutsegtr`, status `ACTIVE_HEALTHY`, PostgreSQL 17.6.
- No new Supabase project was created.
- GitHub Pages deployment run #49054323710: build, report-build-status and deploy jobs all completed successfully.
- The feature branch `feat/multi-academy-saas` has diverged from main (131 commits ahead, 1 behind at audit time). Do not merge it wholesale; subsequent work should branch from current main and cherry-pick only reviewed changes if needed.

## Already implemented and present on main

### Database and tenant foundation
- 30 Supabase migrations are recorded as applied.
- First academy tenant and tenant-membership/subscription architecture exist.
- Tenant IDs, tenant RLS scope, membership helpers and server-managed membership creation are in place.
- Existing tenant-owned rows were backfilled; earlier rollback-only tests covered tenant isolation and cross-tenant branding write rejection.
- Legacy plaintext credential values were cleared; browser access to the old credential table was revoked.
- Payment review, private payment-proof storage, parent-child links, subscription lifecycle records, teacher availability and holiday tables exist.
- Subscription lifecycle cron is configured; reminders are currently in-app events, not email delivery.

### Server functions
- Active: `register-academy`
- Active: `platform-invite-owner`
- Active: `academy-invite-member`
- Existing `create-portal-user` remains active.
- New academy registration and invitations still require real-recipient email verification tests.

### Frontend surfaces
- Platform admin login/dashboard.
- Academy owner registration/login/dashboard and setup/branding controls.
- Parent portal.
- Student fee proof upload.
- Existing admin dashboard links to the SaaS control surface.
- Existing teacher/student portal guards were updated for membership checks.

### Scheduling
- Owner workspace supports recurring schedule creation, availability windows and academy/teacher holidays.
- Database triggers reject recurring teacher/student overlap, validate configured teacher availability and reject class sessions on applicable holidays.
- A full teacher calendar, one-off slot booking UX, timezone conversion regression coverage, recurring session generation and attendance exception workflows are not yet complete.

## Remaining work / release blockers

1. **Tenant-aware white-label conversion across the existing app.** The owner workspace can edit branding, but not every existing public page, admin page, teacher portal, student portal, parent page, receipt, report and notification has been verified to load the active tenant's branding and tenant-scoped data. This is the largest functional gap.
2. **Public academy routing and custom domains.** Domain registry/helper groundwork exists, but public slug/domain routing, verification, DNS/SSL workflow and end-to-end domain tests remain.
3. **Email delivery.** SMTP provider and sender are not configured. Registration verification, owner/staff invitations, password recovery configuration and subscription/fee reminders have not been tested end-to-end with a real recipient. Gmail SMTP may be configured later; do not block unrelated work on it.
4. **Real-account end-to-end tests.** The two-tenant isolation test was a rollback-only database simulation, not two real owner accounts and their teacher/student/parent accounts.
5. **Scheduling completion.** Teacher-specific calendars, per-slot open/closed/break handling, timezone conversions, session generation and attendance exceptions need completion and browser tests.
6. **Parent workflows.** Linked-child overview includes schedules, lesson progress, attendance and fee history; parent messaging and consent workflows remain incomplete.
7. **Billing completion.** Configurable plans and manual payment review exist, but paid prices remain unset, automated outbound reminders are not active, payment gateway integration is absent, MRR/yearly revenue reporting needs verification, and full storage quota enforcement is incomplete.
8. **Legacy data anomalies.** Two teacher records map to profiles/memberships with student roles, and one student record has no matching profile. Preserve these rows until identity mapping is confirmed; do not auto-correct.
9. **Security cleanup.** Current Supabase advisor reports 4 anonymous-callable SECURITY DEFINER functions, 21 authenticated-callable SECURITY DEFINER functions, 129 multiple-permissive-policy performance findings, and leaked-password protection disabled. Review function-by-function before changing grants because existing public messaging, portal and tenant resolution flows may depend on them.
10. **Regression coverage.** Real browser/mobile/laptop regression checks are still required for the public website, legacy admin/teacher/student workflows, Quran learning, Little Muslim Learners and Mishkat Al-Bayan.

## Verified current advisor snapshot

- Security warnings: 4 anonymous-callable SECURITY DEFINER functions; 21 authenticated-callable SECURITY DEFINER functions; leaked-password protection disabled.
- Performance warnings: 129 multiple-permissive-policy findings.
- Health checks completed without a reported health issue at audit time.

These findings are not by themselves proof of a tenant data leak; they require careful review and regression testing before policy changes.

## Safe next implementation sequence

1. Work from a new branch created from current `main`; do not merge the divergent old feature branch.
2. Map every existing route/page to its tenant identity source and data tables.
3. Implement a shared tenant-context/branding resolver, then migrate existing page groups incrementally with fallback-safe behavior for the original academy.
4. Add public academy slug routing and custom-domain verification without changing the existing academy's canonical route.
5. Complete teacher calendar/slot workflows and parent messaging/consent.
6. Complete subscription reporting, quota enforcement and configurable payment methods.
7. Review security warnings individually, then run two-real-tenant role-based tests and full legacy app regression.
8. Deploy only after branch checks pass and all changed routes are verified.

## Explicit exclusions for this phase

- SMTP/email provider setup is deferred at the owner's request; no Brevo account or paid email provider is required to continue other development.
- Do not create another Supabase project.
- Do not change the two teacher/student role anomalies without the owner's confirmation.
- Do not invent subscription prices or publish paid plans without the owner's pricing decision.
- Do not claim 100% completion or production readiness until the above release blockers are tested.

## Incremental implementation added in this audit branch

- Added `window.applyAcademyBranding()` to the shared `js/config.js`. It validates brand colors and HTTPS logo/favicon URLs, applies academy CSS variables, updates opted-in academy name/title/footer/description targets, and updates description metadata.
- Existing admin guard now loads the active academy's branding after membership authorization.
- Existing teacher/student portal guard now loads branding only after the exactly-one-active-membership check succeeds.
- Owner workspace reuses the shared branding applicator.
- Teacher and student dashboard headers now expose explicit academy-brand targets; teacher/student logo elements update when a tenant logo URL is configured.
- Parent overview RPC already returns each linked child's `academy_id`. The parent page now attempts a tenant-filtered academy metadata lookup and displays each child's academy identity (name, title, optional HTTPS logo and validated theme colors) independently, which supports parents linked across multiple academies. If the lookup is unavailable, the legacy academy label remains as a safe fallback.
- GitHub validation workflow now runs `node --check js/config.js` in addition to its existing application-script syntax checks.

## Branch / review status

- Changes are isolated in `audit/saas-completion-roadmap-2026-12-13`.
- Branding implementation PR #12 was merged into `main` as commit `89852bb21acceb4d099c72869adf711aa9b9bd1d`.
- No database schema, tenant data, auth configuration, SMTP secrets, DNS, or subscription pricing were changed.
- Do not deploy this branch until GitHub Actions checks pass and authenticated owner/teacher/student/parent browser tests confirm the tenant branding reads the correct academy. Public marketing pages and custom-domain routing are still not covered by this incremental change.

## CI follow-up (2026-12-13)

- The JavaScript syntax step passed for the shared config, teacher data script, admin/portal scripts, owner workspace and platform dashboard.
- The first inline-script validation attempt exposed a validator defect: it treated JSON-LD structured data as executable JavaScript.
- Corrected the validator on `main` in PR #13 to skip JSON-LD blocks while continuing to parse inline JavaScript. The updated main-branch workflow will re-run this PR's checks; do not consider inline validation passed until that run completes successfully.

## Post-merge verification update

- PR #9 (release validation/report correction) merged to `main`.
- PR #13 (JSON-LD-safe inline script validation) merged to `main`.
- PR #12 (authenticated tenant branding implementation) merged to `main` at `89852bb21acceb4d099c72869adf711aa9b9bd1d`.
- Post-merge GitHub Actions run #44 completed successfully: application JavaScript syntax checks and inline SaaS HTML script checks passed.
- Supabase remained unchanged by PR #12; no migrations or Edge Function deployments were needed for this front-end branding increment.
- The earlier Pages deployment run #49054323710 verified the SaaS foundation deployment, but a separate post-PR-12 Pages deployment was not available to verify at the time of this update. Do not assume the latest branding files are live until the GitHub Pages deployment status is confirmed.
- Real authenticated browser tests remain outstanding because separate owner, teacher, student and parent test accounts were not supplied. The database tenant-isolation simulations remain useful but are not a substitute for those tests.

## Database insert-scoping hardening (2026-12-13)

- Added and applied migration `20261213025028_default_academy_id_for_legacy_inserts` to the existing Supabase project.
- Installed `trg_assign_request_academy_id` on 33 public tables with nullable `academy_id` columns.
- For authenticated requests, missing tenant IDs are filled only from `current_academy_id()` (an authorized active academy selected by trusted app metadata or the user's single active membership).
- For anonymous requests, missing tenant IDs are filled from `public_academy_id()`, which resolves a verified host or the original academy's public route.
- Explicit tenant IDs are never overwritten. Service-role, postgres and SQL-editor operations are deliberately left unchanged.
- Verified in rollback-only tests: an authenticated owner inserting a course without `academy_id` received the owner's academy ID; a separate temporary-table test verified authenticated and anonymous resolution. No test rows were committed.
- This is a safe default for legacy insert paths, not a replacement for RLS. Cross-tenant values remain subject to existing restrictive tenant policies.


## Latest implementation and verification snapshot (2026-12-13, 03:10 UTC)

- GitHub PR #16 added `.github/workflows/deploy-pages.yml` and was merged. The workflow deploys the repository root on every push to `main`, supports manual dispatch, uses the official Pages configure/upload/deploy actions, and serializes deployments with a single concurrency group.
- Pages deployment run #49059674441 (workflow run #1) completed successfully. Checkout, Configure Pages, Upload Pages Artifact and Deploy Pages all passed.
- After subsequent database/performance commits, Pages deployment run #49059810327 (workflow run #3) completed successfully. Checkout, Configure Pages, Upload Pages Artifact and Deploy Pages all passed.
- GitHub Actions SaaS validation run #49059810300 (run #54) completed successfully for the latest main commit `af7e27a2d523fb95a18997b49ca0381e94548e2e`.
- PR #17 added the FK-index migration `20261213032000_index_uncovered_foreign_keys`; it was merged and applied to the existing Supabase project.
- PR #18 added `20261213033000_index_private_conversation_user_two`; it was merged and applied to the same project.
- Supabase now records 33 applied migrations. The two additive index migrations do not change application rows, constraints or RLS policies.
- Re-running the Supabase performance advisor after both index migrations returned zero `unindexed_foreign_keys` findings (down from 31). The advisor still reports 129 multiple-permissive-policy findings and informational unused-index notices; do not drop indexes based only on short-term unused status.
- Security advisor remains at 4 anonymous-callable SECURITY DEFINER functions, 21 authenticated-callable SECURITY DEFINER functions, 2 RLS-enabled/no-policy informational findings, and leaked-password protection disabled. These require individual function/policy and hosted Auth configuration review; no blanket grant revocations were applied.
- Health advisor returned no findings.
- The live Pages URL remains `https://haroonibnrasheedonlinequranacadmey.github.io/Haroon-Ibn--Rasheed-Online-Quran-Acadmey/`. The deployment action success is authoritative for GitHub Pages publishing; direct retrieval through the web reader was unavailable in this environment.



## Live-site smoke verification (2026-12-13)

- PR #21 added a post-deploy HTTP smoke check to the Pages workflow. The check uses the deployment action's returned URL, retries propagation, and requires a successful HTTP response containing an HTML document.
- Latest main deployment run #49059936460 (workflow run #6) completed successfully, including the new `Verify deployed website responds` step.
- SaaS validation run #49059936419 (run #61) completed successfully.
- This confirms GitHub Pages published the repository root and the live URL returned HTML. It does not replace full interactive browser acceptance testing of sign-in, student/teacher/parent workflows.
