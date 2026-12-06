# Ramadan Companion build notes

## Builds
- Android debug APK artifact: `ramadan-android-apk`
- Windows NSIS installer artifact: `ramadan-windows-installer`
- GitHub Actions workflow: `.github/workflows/ramadan-companion-ci.yml`

## Notification modes
- Android APK: Capacitor Local Notifications schedules the next 24 hours with Android alarms. The user must grant notification permission. Reopen the app daily so the next day's prayer timetable can be refreshed.
- Windows installer: notifications are scheduled by the Electron main process and continue while the app is hidden in the system tray. Closing the window hides it; choosing Quit stops reminders. The app must be running (including in tray).
- Browser/PWA: Web Push subscriptions are stored per signed-in user and the Edge Function sends test and queued notifications. Delivery while the browser is closed requires the Supabase Cron dispatcher described below.
- The app refreshes its next-day schedule while it is open. Prayer times should be checked against the selected city/local mosque.

## Separate Ramadan Supabase project
Run these SQL files in order, only in the Ramadan Companion project:
1. `supabase/ramadan-companion.sql` (only if the base schema has not already been run)
2. `supabase/002-completion-migration.sql`
3. `supabase/003-push-notifications.sql`

Deploy `supabase/functions/ramadan-push/index.ts` as the Edge Function `ramadan-push`. Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Add these secrets in the Ramadan project's Edge Function secrets:
- `VAPID_PUBLIC_KEY` = public key in `supabase-config.js`
- `VAPID_PRIVATE_KEY` = matching private key supplied separately to the project owner; keep secret
- `VAPID_SUBJECT` = `mailto:easyquranlearning10@gmail.com`
- `CRON_SECRET` = a long random secret

The app can subscribe a signed-in browser/device and send a test push. For app-closed Web Push reminders, create a Supabase Cron job that POSTs `{"action":"dispatch"}` to `/functions/v1/ramadan-push` every minute with header `Authorization: Bearer <CRON_SECRET>` and `Content-Type: application/json`. Keep CRON_SECRET and service-role key out of browser code.

Delivery depends on device permissions, internet access, active subscriptions and supported OS/browser behavior. Test on real Android and Windows devices before relying on alerts. Windows tray reminders stop if the user quits the app or shuts down the PC.

Never use the Quran Academy Supabase project. Never commit service-role keys, VAPID private keys, CRON secrets, or database passwords.
