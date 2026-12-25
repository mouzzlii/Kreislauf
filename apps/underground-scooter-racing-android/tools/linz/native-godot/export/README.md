# Linz Native: reproducible private export recipe
Godot 4.8.stable.official.6b1d9928d, Windows x86_64 embedded PCK and Android arm64-v8a.
Free official sources. The Godot template archive is 1,351,038,273 bytes, but ranged download extracts only selected official members and validates ZIP CRC32. Archive URL:
https://github.com/godotengine/godot-builds/releases/download/4.8-stable/Godot_v4.8-stable_export_templates.tpz

In this directory:
```bash
curl -fsSL -H 'Range: bytes=1350972737-1351038272' https://github.com/godotengine/godot-builds/releases/download/4.8-stable/Godot_v4.8-stable_export_templates.tpz -o tail.bin
mkdir -p home/.local/share/godot/export_templates/4.8.stable
python fetch_template.py version.txt android_release.apk windows_release_x86_64.exe
python stage_export.py /path/to/frozen-Godot-project /path/to/export-stage /path/to/licenses
```
The raw GLB and sky JPG files move into equivalent *.bin resources in staging; exact source bytes retained. GLTFDocument uses buffer loading. Allows export filters to carry non-imported resources without double packaging imported meshes. Source tree is untouched. Check final-asset-report.json for exact frozen asset hashes. Android texture import flag is required by Godot even with raw embedded visual assets. No game logic changes are made.

Android SDK official download URLs:
- https://dl.google.com/android/repository/build-tools_r36.1_linux.zip (extract actual version 36.1.0 at SDK/build-tools/36.1.0)
- https://dl.google.com/android/repository/platform-36_r02.zip (extract SDK/platforms/android-36)
- https://dl.google.com/android/repository/platform-tools-latest-linux.zip (extract SDK/platform-tools)
- https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip (extract SDK/cmdline-tools/latest)
- JDK 21 local installation used.

Configure Godot Editor Settings export/android/java_sdk_path and export/android/android_sdk_path to the local folders; export uses non-Gradle standard template. Use a separate **local test signing key** stored outside the project. Set only in the export process environment:
GODOT_ANDROID_KEYSTORE_RELEASE_PATH, GODOT_ANDROID_KEYSTORE_RELEASE_USER, GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD.
Keep the same key private for updates of this test application; if it is lost, use a separate app ID without deleting saves. No key is included here.
Test app id at.doubleyou.undergroundscooterracing.linznative, version 0.1.0-native/1, local signer only, no store publication.

```bash
godot --headless --path /path/to/export-stage --editor --import --quit
godot --headless --path /path/to/export-stage --export-release "Windows Desktop" /path/to/Linz-Native-Hauptplatz.exe
godot --headless --path /path/to/export-stage --export-release Android /path/to/Linz-Native-Hauptplatz.apk
godot --headless --path /empty/directory --main-pack /path/to/Linz-Native-Hauptplatz.exe -- --selftest
apksigner verify --verbose --print-certs /path/to/Linz-Native-Hauptplatz.apk
zipalign -c -P 16 4 /path/to/Linz-Native-Hauptplatz.apk
aapt dump badging /path/to/Linz-Native-Hauptplatz.apk
```
Observed native Windows EXE data pack selftest passed in an empty runtime directory. APK signed v2/v3 with verified arm64 native Godot library, exact 4 assets, exact sector JSON, no requested Android permissions. Actual Windows OS/GPU or Pixel device run not performed. Windows ZIP includes source and engine license notices.

Final Windows ZIP SHA256 ee569fcc7619b9df80f5408fbb3eaecb46f35bae71be3c3b72cd9636752e2464, 53,915,206 bytes.
Final Android APK SHA256 43310abd8dbe17ec78f2b94cfb34aee5ce20b5d40523dd411e5a9d2224cb3984, 41,618,290 bytes.
