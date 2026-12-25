# Local Android preview 10 packaging fallback

This **debug/test-only** recipe uses the project's own previous native Capacitor shell, not downloaded application code. It does not publish to any store, request a paid service, or need a GitHub Actions run. Use the normal source-native Gradle build for production; Maven dependency resolution failed in the restricted build environment, so this is deliberately not represented as a native recompile.

## Inputs and provenance
- Original user-owned `Underground-Scooter-Racing-Linz-Preview.apk`, exactly SHA-256 `3d2afb21367a4803036d77b97bec07403028716661c249a8f287dfa6c9307d92`. Its package is `at.doubleyou.undergroundscooterracing.linzpreview`, built with API 35 and minSdk 23. The original verified v1/v2 signature; this recipe rejects other source bytes.
- `www` from `npm run build:mobile` in the same project. `node tests/mobile-bundle-check.mjs` verifies the generated bundle. The full copy includes game files, local assets, real-linz.html; no network/CDN is required for these game files.
- Local Java 21 (JDK or JRE), official Android SDK Build Tools 35.0.0 (`aapt`, `zipalign`, `apksigner`), Python 3, Bash. No external Python packages needed.

Run from this directory (the output MUST be a new path and the dedicated local test key resides outside the output directory and repository):

```bash
export JAVA_HOME=/path/to/java21
export ANDROID_SDK_ROOT=/path/to/android-sdk
./package-preview10.sh /path/to/Underground-Scooter-Racing-Linz-Preview.apk \
  /path/to/built/www /path/to/test-deliverables/Scooter-Linz-Preview10.apk \
  /path/to/private-local-keys/preview10-test-key.p12
```

The local test key is conventional debug-only signing, *not* release signing. Retain the same key securely on the same authorized build machine for subsequent updates to this particular APP ID. Do not copy it into a public repo, the output folder, or shared archives. If this local signer is lost, build a separately installable preview package rather than removing an existing app and risking its saves.

## What the script changes
- `AndroidManifest.xml`: exact app ID, versionCode 1, versionName 0.9.13-linz10, app-specific dynamic receiver permission, both app-specific provider authorities. Keep the fully qualified existing `MainActivity` and existing activity/permission flags; Android permits native namespace to differ from application ID.
- `resources.arsc`: resource package name and two string resources (app label and app-ID/custom scheme). No resource IDs or style metadata is changed.
- `assets/capacitor.config.json`: same new app ID and label.
- `assets/public`: exact current local `www` payload. Retain empty Cordova stub JS files expected by the Capacitor wrapper.
- Remove previous signing entries, align APK and sign with the isolated local key. Original APK and previous saves remain untouched.

## Verification
The Python recipe validates source hashes and binary string pool structures, checks all web-file SHA-256 values byte-for-byte, verifies all other native/static entries against the original, runs Android AAPT manifest and resources checks, confirms APK alignment and v1/v2/v3 signatures. It also checks the registered Activity FQCN, package, app label, permission, provider authorities and config. The prior native shell's `MainActivity` class and DEX stay byte-identical. Local content is served by Capacitor from `assets/public`.

**Limitations:** Android installation/startup on a physical Pixel and native emulator are not verified. The app ID differs from older test apps, so installs side-by-side under "Scooter Linz Preview 10"; it is not an update to their existing saves. Source-native Gradle and release-signing remain future tasks. Do not claim production certification or distribute this debug certificate publicly as a production signing key.
