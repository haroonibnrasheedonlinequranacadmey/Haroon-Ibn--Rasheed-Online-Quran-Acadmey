# Ramadan Companion — Android and Windows builds

This app remains separate from the Quran Academy backend and uses only the dedicated Ramadan Companion Supabase project.

## Windows desktop build
Requirements: Windows 10/11 x64 and Node.js 20+.
```powershell
cd ramadan-app
npm install
npm run desktop:win
```
Installer output: `dist/`.

## Android APK build
Requirements: Windows 10/11 x64, Node.js 20+, Android Studio with Android SDK Platform API 35, Build-Tools and Platform-Tools, JDK 21, and JAVA_HOME/ANDROID_HOME configured.
```powershell
cd ramadan-app
npm install
npx cap add android
npm run android:build
```
Debug APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

For public release, configure a private signing keystore and build a signed release APK/AAB. Never commit keystore files or passwords.

## Still required before release
The package projects are scaffolding, not completed or tested installers. The current reminder JavaScript uses a page-active timer and cannot guarantee prayer notifications after the app is closed. Native Android scheduling must be implemented and tested with notification permission, exact-alarm/battery restrictions, and daily prayer-time refresh. Push notifications require a deployed sender (such as a Supabase Edge Function) and protected server-side secrets.

Configure Email provider, email confirmation/template, SMTP, and allowed redirect URLs in the separate Ramadan Companion Supabase project. Validate OTP and password reset on real devices.

Keep only the Supabase publishable key in client configuration. Never put service-role keys, VAPID private keys or signing credentials in the app or GitHub. Test account flows, data isolation, prayer times in multiple cities/time zones, notifications in foreground/background/force-stop/reboot, Windows installer/uninstaller, and update delivery.
