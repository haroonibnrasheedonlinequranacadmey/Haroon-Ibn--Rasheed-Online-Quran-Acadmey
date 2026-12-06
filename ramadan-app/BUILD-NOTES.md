# Ramadan Companion build notes

## Builds
- Android debug APK artifact: `ramadan-android-apk`
- Windows NSIS installer artifact: `ramadan-windows-installer`
- GitHub Actions workflow: `.github/workflows/ramadan-companion-ci.yml`

## Separate Ramadan Supabase project
Run these SQL files in order, only in the Ramadan Companion project:
1. `supabase/ramadan-companion.sql` (only if the base schema has not already been run)
2. `supabase/002-completion-migration.sql`
3. `supabase/003-push-notifications.sql`

Deploy `supabase/functions/ramadan-push/index.ts` as the Edge Function `ramadan-push`. Set these Edge Function secrets:
- `SUPABASE_URL` = Ramadan project URL
- `SUPABASE_ANON_KEY` = Ramadan project's publishable/anon key
- `SUPABASE_SERVICE_ROLE_KEY` = Ramadan project's service-role secret (dashboard only; never commit it)
- `VAPID_PUBLIC_KEY` = public key in `supabase-config.js`
- `VAPID_PRIVATE_KEY` = matching private key supplied separately to the project owner; keep secret
- `VAPID_SUBJECT` = `mailto:easyquranlearning10@gmail.com`
- `CRON_SECRET` = a long random secret of your own

The app subscribes a signed-in browser/device and can send a test push. For app-closed scheduled reminders, create a Supabase Cron job that POSTs `{"action":"dispatch"}` to `/functions/v1/ramadan-push` every minute with header `Authorization: Bearer <CRON_SECRET>` and `Content-Type: application/json`. Keep CRON_SECRET and service-role key out of browser code.

Push delivery depends on OS/browser support, permission, internet access, VAPID secrets and an active subscription. Verify test and scheduled pushes on a real Android device. Web Push on Windows requires a supported Chromium-based browser/PWA; the Electron installer needs native Windows scheduling before app-closed delivery can be promised. Android native APK delivery must also be tested separately.

Never use the Quran Academy Supabase project. Never commit service-role keys, VAPID private keys, CRON secrets, or database passwords.
