# UNDERGROUND SCOOTER RACING – Android

**Android test build: 0.3.0** (five-chapter story campaign, swipe-only controls and euro-denominated game balance).

This folder builds a native Android APK around the existing 3D endless-runner game.

## Current release

- Android debug/test APK, built by GitHub Actions.
- The HTML, game code and Three.js runtime are bundled inside the APK; the game does not need a CDN at runtime.
- Game data (balance, unlocked items, selected equipment and best distance) is stored in the app's local WebView storage. There is no account, cloud save or game-data upload.
- Story mode follows Mika, who has no fixed home and relies on an old e-scooter while collecting deposit bottles and cans. Five chapters lead through increasingly demanding bot races.
- Winning a chapter unlocks the next one and pays a chapter reward. Rivals accelerate, obstacles become denser and race distance grows with each chapter.
- Scooter tuning choices matter: motors and frames improve speed, racing wheels shorten lane-change cooldown and the power battery adds one life.
- The in-game balance is displayed in **€**, but remains fictional game currency with no real-world value. Each bottle/can gives **€0.25**; shop items cost **€6–€64** after a fourfold increase. Balances, chapter rewards and shop prices are stored as integer euro cents. Legacy balances convert at **100 old SP = €1.00**; saved progress, unlocked items and equipment are retained.
- Mobile controls are swipe-only: swipe left/right to change lane, up to jump and down to duck. No movement buttons are shown.
- Real-money purchases and promotions are not implemented or enabled.

## Android build repository fallback

The CI patches generated Gradle repository declarations to try the Google Cloud Storage Maven Central mirror before the Maven Central endpoint. Maven Central remains configured as a fallback. This reduces exposure to transient HTTP 429 responses during dependency resolution.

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
