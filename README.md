# Selah — iPhone app (Capacitor)

The **Selah** scripture‑meditation web app, wrapped as a native iOS (and Android) app with
**local scheduled prayer‑time reminders** — Morning / Afternoon / Evening / Night, each opening
a chosen situation. Reminders are 100% on‑device (no server, works offline).

## Layout
```
src/          Selah source: selah-template.html + word banks (edit here)
scripts/      build-web.js — builds www/index.html from the template
www/          generated web layer the app loads (index.html + kjv.json)   [gitignored, rebuilt]
assets/       icon.svg / splash*.svg sources for the app icon & splash
ios/ android/ native projects (Capacitor)
capacitor.config.json   appId com.taiwoadegoke.selah, appName Selah
codemagic.yaml          cloud iOS build → TestFlight (no Mac needed)
```

## Everyday commands (Windows, Node 22+)
```
npm run build:web      # rebuild www/index.html from src/ after editing Selah
npx cap sync           # copy www into the native projects (do this after every build:web)
npx @capacitor/assets generate   # regenerate app icon + splash from assets/*.svg
```
> Like clasp: editing `src/` does nothing to the app until you `build:web` **and** `cap sync`.

## Build the iPhone app (no Mac)
Phase 2 is done in the browser once:
1. **Apple Developer Program** ($99/yr) — developer.apple.com/programs
2. Register bundle id **com.taiwoadegoke.selah**, create the App Store Connect **app record**,
   and an **App Store Connect API key** (.p8, Issuer ID, Key ID).
3. **Codemagic** (free tier) — connect this repo, add the API key integration, fill the two `<FILL>`
   values in `codemagic.yaml`, push to `main` → builds + signs + sends to **TestFlight**.
4. Install from **TestFlight** on your iPhone.

## Build the Android app (free — no Mac, no Android SDK, no yearly fee)
Pushing to GitHub triggers **`.github/workflows/android-debug.yml`**, which builds an installable
APK in the cloud. To get it on a phone:
1. GitHub → the repo → **Actions** tab → open the latest **Android APK (sideload)** run.
2. Download **`selah-android-apk`** from the run's **Artifacts**, unzip → `app-debug.apk`.
3. On the Android phone, allow **install unknown apps** for your browser/Files app, open the APK, Install.

Reminders work fully on Android (100% on‑device). A Google Play **Store** listing is a one‑time $25
later and is **not** needed just to install the APK this way.

## Making the next app in the family
Copy this folder, then: change `appId`/`appName` in `capacitor.config.json`, swap `src/` (the web app)
and `assets/icon.svg`, run `build:web` → `cap sync` → `@capacitor/assets generate`, and give it its own
bundle id + App Store Connect record. Same one Apple account covers all of them.
