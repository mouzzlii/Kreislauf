# UNDERGROUND SCOOTER RACING – Android

This folder builds a native Android APK around the existing 3D endless-runner game.

## Current release

- Android debug/test APK, built by GitHub Actions.
- The HTML, game code and Three.js runtime are bundled inside the APK; the game does not need a CDN at runtime.
- Game data (balance, unlocked items, selected equipment and best distance) is stored in the app's local WebView storage. There is no account, cloud save or game-data upload.
- The shop uses **SP (Spielgeld)**, not euros. Bottles/cans award 25 SP. All 16 current shop prices have been doubled.
- Mobile controls: large left/right thumb pads, horizontal swipes to change lane, swipe up to jump and swipe down to duck.
- Real-money purchases and promotions are not implemented or enabled.

## Build locally

Requires Node.js 20+, JDK 21, Android SDK and Gradle wrapper support.

```sh
npm install
npm test
npm run prepare
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Release policy

See [RELEASE_POLICY.md](RELEASE_POLICY.md). The current build is a free test release. Do not treat this debug APK as a Google Play production release.
