# Ramadan Companion build notes

The Android debug APK and Windows NSIS installer are built by GitHub Actions.

- Android workflow artifact: `ramadan-android-apk`
- Windows workflow artifact: `ramadan-windows-installer`
- Workflow: `.github/workflows/ramadan-companion-ci.yml`

The workflow creates build artifacts for validation. It does not publish a public release automatically.

Before enabling cloud progress sync, run:
1. `supabase/ramadan-companion.sql` in the dedicated Ramadan Companion Supabase project if the base schema has not already been applied.
2. `supabase/002-completion-migration.sql` in that same project.

Do not use the Quran Academy Supabase project for this app. Never commit Supabase service-role keys, VAPID private keys, or database passwords.

Background push reminders need a deployed server-side sender and VAPID secrets. Android native background alarms and real-device notification delivery must be tested separately before promising guaranteed reminders while the app is closed.
