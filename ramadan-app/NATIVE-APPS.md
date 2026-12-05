# Ramadan Companion native app builds

This folder is the standalone app source. It is kept separate from the Quran Academy backend.

## Targets
- Android: Capacitor Android project and APK.
- Windows: Electron NSIS installer.
- macOS: Electron DMG/ZIP (unsigned free build).

## Requirements
- Node.js 20 or newer and npm.
- Android Studio + Android SDK for Android builds.
- Windows machine for Windows installer builds.
- macOS + Xcode command line tools for macOS builds. A Windows machine cannot produce a properly tested/signable Mac app.
- Internet access for npm dependencies and Android Gradle downloads.

## First-time setup
Run these commands from this directory:

```bash
npm install
npx cap add android
npx cap sync android
```

Open Android Studio with `npm run android:open`. Build a debug APK in Android Studio, or run `npm run android:build` from a shell with the Android SDK configured.

For Windows:
```bash
npm run desktop:win
```

For macOS (run on a Mac):
```bash
npm run desktop:mac
```

## Important implementation status
These are packaging foundations, not a claim that installable binaries have already been built or tested. Prayer reminders while the app is closed still need native scheduling and a complete timetable-to-notification integration. Remote push notifications and secure server-side delivery also need deployment/configuration. The existing browser reminder loop alone cannot guarantee alerts while the app is closed.

Do not put Supabase service-role keys or VAPID private keys in this app source. Only the public publishable key belongs in the client.
