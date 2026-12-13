# UNDERGROUND SCOOTER RACING – Android

**Android test build: 0.9.14** (expanded 240-unit Neonstadt, eleven named districts, eleven race/event hotspots, six event formats, eight stunt zones, frontier discovery, six street encounters, seven interactive residents and five branching quest lines).

This folder builds a native Android APK around the existing 3D endless-runner game.

## Current release

- Android debug/test APK 0.9.14, built by GitHub Actions.
- The Android build compiles the game, city module and Three.js into one local classic JavaScript bundle, transpiled for older Android WebViews. The APK does not need a CDN or runtime ES-module import. Its generated bundle is syntax-checked before packaging.
- Game data (balance, unlocked items, selected equipment and best distance) is stored in the app's local WebView storage. There is no account, cloud save or game-data upload.
- Story mode includes two different life paths: stay modest with little money, or grow from a bottle collector into a recycling entrepreneur. Both paths have five chapters, different narratives and different chapter rewards.
- **Neonstadt open world** includes a procedural city grid, 256 instanced building shells across eleven districts, illuminated windows with metallic frames, mullions and sills, selected glass-railed balconies, street-facing shopfront glazing and awnings, crosswalks and street furniture, a minimap, collectible deposit pickups, six moving scooter riders in traffic and eleven race and event hotspots, eight stunt areas, five frontier beacons, six street encounters and thirty deposit pickups. Traffic is lightweight and uses a proximity slowdown on contact. Standalone Trick Jam, Time Trial, Circuit, Enduro, Sprint and Checkpoint Rally events have their own win conditions and rewards. The Checkpoint Rally now uses six physical three-lane gates; the required lane is shown before each gate, missed lanes do not count, and a distance-only finish cannot win. The rideable map begins with a 132 m radius and expands through event wins and discovery beacons up to 236 m. This is an expanded open-world prototype, not yet a seamless AAA-scale city.
- **Visual detail pass (11.12.2026):** The 256-building/eleven-district city retains PR #80's world scale, riverfront, wet roads and night effects while restoring higher-detail architecture from PR #72: metallic window frames, mullions, sills, floor bands, selected glass-railed balconies and storefronts. The player scooter also regains front/rear fenders, alloy ribs, amber indicators, mirrors, grips, brake calipers, battery side panel, deck bolts, rear reflector and fork badge. Android/Web sources are synchronized. Android smoke tests, offline bundle validation, APK build and Web parity passed on commit `478b20862c0c81512ec4af4c86543e0ec27ebd73` (Android run `48781115764`, Web run `48781115775`). The APK ZIP is valid, embedded `game.bundle.js` passes `node --check`, and the compiled bundle contains the new scooter and facade markers. Real Pixel/HP visual and performance acceptance remains outstanding.
- **Free-roam driving 0.7.9:**
- **Traffic flow & Fahrtechnik 0.9.14:** Zehn bewegte Verkehrsteilnehmer (Scooter und Autos) reagieren als Teil der offenen Stadt. Saubere Hochgeschwindigkeits-Passagen werden als Near-Miss erkannt, wenn der Scooter den nächsten Abstand zwischen 2,20 und 3,55 m hält und mindestens 10 m/s fährt. Trefferketten bleiben 4,5 Sekunden aktiv; jedes Fahrzeug hat neun Sekunden Sperre gegen wiederholtes Farming. Die Spielguthaben-Belohnung steigt stufenweise von 0,05 € bis maximal 0,25 € pro sauberer Passage. Zu enge Vorbeifahrten lösen weiterhin die Gegenverkehr-Abbremsung aus und zählen nicht als Near-Miss.
- **Checkpoint Rally 0.9.13:** Sechs sichtbare Dreispur-Tore bewegen sich auf den Fahrer zu. Die jeweilige Zielspur ist vorab markiert; der Treffer zählt nur, wenn der Scooter beim Durchfahren tatsächlich im geöffneten Korridor steht (max. 0,46 m Zentrierabweichung). Falsche Spuren werden als verpasst gespeichert; alle sechs Tore müssen getroffen werden. Ein Distanzziel allein kann keinen Sieg mehr auslösen. Die Tor-Geometrie wird nur einmal aufgebaut und zwischen Rennen wiederverwendet.
- **Open-world progression 0.9.13:** Die befahrbare Stadtgrenze wächst stufenweise durch Event-Siege und fünf Kartierungs-Sender. Begegnungen umfassen Pfandschnorrer, betrügerische Werkstätten und Scooter-Diebe. Skateparks und Kicker lösen bei ausreichender Geschwindigkeit automatische Sprünge aus.
- **Mobile performance 0.8.0:** WebGL antialiasing is disabled and the renderer is capped at 1× device pixel ratio. The animation loop targets 60 fps during play and 30 fps in menus, and is cancelled on Android WebView background/page-hide events; touch and keyboard movement input is cleared on suspension. reverse gear is available by holding the downward touch gesture (or Arrow Down / S); it brakes to a stop before reversing, and steering direction is correctly inverted while backing up. Building collisions use short movement substeps and axis sliding to reduce corner snagging. The follow camera is closer, and scooter/rider base colors and highlights have stronger contrast.
- **Performance update (source branch PR #72, 07.12.2026):** The shared Android/browser game source adapts render resolution to measured frame time (0.65×–1.0×), caps HUD refreshes at 10 Hz and batches static city roads, sidewalks, curbs, roofs, neon roof accents, lamps and bins with instanced meshes. The game-code revision `0eaad145a03434f16eb57b53453cd8021cc46661` passed Android build [#48150690575](https://github.com/mouzzlii/Kreislauf/actions/runs/48150690575) and Web validation [#48150690674](https://github.com/mouzzlii/Kreislauf/actions/runs/48150690674). Subsequent README-only documentation commits do not change game code; the same source was rebuilt and validated on README-only commit `6e9958122491b4a4e1cdfe6c3817163921596cf8`: Android [#48153621481](https://github.com/mouzzlii/Kreislauf/actions/runs/48153621481) and Web [#48153621494](https://github.com/mouzzlii/Kreislauf/actions/runs/48153621494) succeeded. APK artifact ID `16211817807`, SHA-256 `db3758456fb2c6961a6b1a46cfc1d21a8b9b2759ebb0667254e0a67d288371e5`. No new FPS benchmark or physical Pixel 10 Pro test is claimed. No new FPS benchmark or physical Pixel 10 Pro test is claimed.
- Race hotspots are discovered by approaching them and saved locally. The main-menu race directory lists every discovered event with **Start now** and **Navigate** actions. Navigation draws a route over the street grid and shows a turn arrow plus remaining distance; it does not drive automatically.
- A race counts as a win only when the player finishes strictly ahead of every rival. Ties, lower placements and interrupted races are not wins and grant no chapter unlock or victory prize. The result is checked against every rival before progression is saved.
- Winning a chapter unlocks the next one and pays a chapter reward. Rivals accelerate, obstacles become denser and race distance grows with each chapter.
- Scooter tuning choices matter: motors and frames improve speed, racing wheels shorten lane-change cooldown and the power battery adds one life.
- The in-game balance is displayed in **€**, but remains fictional game currency with no real-world value. Each bottle/can gives **€0.25** as pending Pfand; it is credited to the spendable balance only when a story race reaches its normal finish line. Interrupted/abandoned runs keep it unbanked. Shop items cost **€6–€64**. Balances, chapter rewards and shop prices are stored as integer euro cents. Legacy balances convert at **100 old SP = €1.00**; progress, unlocked items and equipment are retained.
- Narrative content is data-driven in `source/story.json`. The two fixed life paths and all progress are stored locally; no account or cloud is required.
- In open world, PC controls use WASD/arrows; on mobile, a dedicated virtual joystick at the lower left controls steering, forward acceleration and reverse/braking. Separate jump and duck buttons are available on the right; double-tapping within 650 ms extends the action to 1.56 seconds and triggers a backflip or spin. Motion mode auto-cruises at a capped speed after calibration: tilt left/right to steer, pull back to jump and tilt forward to duck; touch controls remain visible if calibration fails. The rest of the playfield retains drag-to-drive as a fallback. In race events, mobile controls can be selected as swipe, four on-screen buttons, a virtual joystick with separate jump/duck buttons, or motion controls; swipe gestures remain available as fallback. The selected control mode is stored locally.
- Rider and scooter appearance can be upgraded with helmets, protective clothing, body kits and lighting. Some cosmetic upgrades unlock only after story progress.
- Real-money purchases and promotions are not implemented or enabled.

## Test-install isolation (0.7.8)

- This diagnostic APK uses the separate Android application ID `at.doubleyou.undergroundscooterracing.test078`.
- It installs alongside the existing app instead of replacing it. The existing installation and its local save remain untouched.
- The isolated test app starts with its own local save; it does not automatically import progress from the existing app.

## Interaktive Stadtaufträge (Meisterwerk-Entwicklungszweig)

- Neonstadt enthält sieben eigenständige Bewohner mit fünf Questlinien: MC Kobalt/DJ Mira/Rex, Baba Turbo, Leni Pixel, Nora Night und Vanessa Velvet. Die Gespräche enthalten Entscheidungen und unterschiedliche Belohnungen. Neun lokale Sammelobjekte schalten die nächsten Questschritte frei.
- Die Aufgaben bestehen aus Sammelobjekten, Dialogen, Entscheidungen, Lieferungen und Belohnungen. Kobalts Quest bietet mehrere faire Lösungswege; Leni bietet eine Gemeinschafts- oder Einzelgestaltung.
- Bewohner, Sammelobjekte und Markierungen werden prozedural aus lokalen 3D-Geometrien erzeugt. Es gibt keine zusätzlichen Bilddateien, Portrait-Downloads oder Laufzeit-Netzwerkaufrufe.
- Questfortschritt, Entscheidungen, Respekt und gesammelte Questobjekte werden lokal gespeichert und bei der Save-Migration validiert.

## Pfandregel

Flaschen und Dosen erhöhen zunächst nur das separate, ungesicherte Pfandguthaben. Dieses wird erst bei regulärem Story-Rennabschluss in das ausgebbare Spielguthaben übertragen. Bei Abbruch oder Ausfall bleibt es erhalten.

## Open source and story contributions

- This app folder is licensed under **GNU GPL-3.0-or-later**. See `LICENSE`.
- Edit `source/story.json` to change the default story, life paths, chapter text, rewards, locations and goals without changing the race engine.
- Edit `source/world.json` to change districts, map bounds, collectible locations and race hotspots. The generated city geometry is in `source/city-world.js`.
- In the game, open Story Mode → **Geschichte selbst ändern** to edit a story locally, copy an existing life path, or import/export a JSON story file.
- See `CONTRIBUTING.md`, `STORY_FORMAT.md` and `WORLD_FORMAT.md` for story and city-map schemas and validation rules.
- Changes to `source/game.js` are only needed for new gameplay mechanics.

## Android build repository fallback

The CI patches generated Gradle repository declarations to try the Google Cloud Storage Maven Central mirror before the Maven Central endpoint. Maven Central remains configured as a fallback. This reduces exposure to transient HTTP 429 responses during dependency resolution.

## Build locally

Requires Node.js 20+, JDK 21, Android SDK and Gradle wrapper support.

```sh
npm install
npm test
npm run build:mobile
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Release policy

See [RELEASE_POLICY.md](RELEASE_POLICY.md). The current build is a free test release. Do not treat this debug APK as a Google Play production release.

## Neue Fahrmanöver und Boosts (0.7.3)

- Zwei schnelle Aufwärts-Wischgesten nacheinander: Backflip.
- Zwei schnelle Abwärts-Wischgesten nacheinander: Scooter-Drehung.
- Seltene volle Energy-Dosen: sechs Sekunden Durchbruch-Boost; Straßenhindernisse zerbrechen sichtbar in fliegende Fragmente mit Stoßwellen-Effekt. Auch in Neonstadt sind spezielle Energy-Dosen platziert.

## Android startup hardening (0.7.4)

- The Android package now loads one local classic JavaScript bundle instead of resolving a chain of ES modules at runtime.
- The bundler moves asynchronous data loading into an explicit startup function and targets Chrome 58 syntax to avoid newer Android WebView parser failures.
- CI checks the generated bundle with Node's JavaScript parser and validates that it contains no imports, exports or CDN dependency.
- Startup/load errors are surfaced on screen with the underlying message instead of a generic failure notice.
- This is a build- and syntax-verified compatibility improvement; a successful CI build still does not replace a real-device launch test.

## Syntax error fix and build lifecycle (0.7.5)

- Removed the extra closing brace after the open-world update loop; it caused the reported `Unexpected token 'function'` at `startOpenWorld()`.
- Mobile bundling now runs only through the explicit `npm run build:mobile` command, not during `npm install`.
- The Android CI runs source checks, builds the single-file Chrome 58-compatible bundle, parses that exact bundle with `node --check`, and only then builds the APK.

## Scooter cosmetic initialization and source parsing (0.7.6)

- Added the missing neon, chrome and rally frame-kit meshes plus the scooter underglow light before the first cosmetic application. Selecting any of the three scooter body kits no longer dereferences missing scene objects.
- Source checks now run the JavaScript parser on the browser game module, city module and both startup scripts. This catches browser-side syntax errors independently of the Android bundle check.
- The standalone browser preview and Android build use fresh startup cache keys.

## Android runtime diagnostics (0.7.7)

- The game is marked ready only after the first successful WebGL render, not before.
- Android now captures global JavaScript errors, rejected promises, failed local resource loads and a first-frame startup timeout.
- The diagnostic panel includes the failing startup phase and stack details, so a device-only failure can be traced without clearing local save data.
- This is diagnostic hardening; the build still requires a real-device launch confirmation.

## Safe side-by-side diagnostic build (0.7.8)

- The test package ID is isolated from the existing installation to avoid debug-signature update conflicts and protect the existing local save.
- The new test app has separate local progress. Do not uninstall the existing app when installing this diagnostic build.


## Testversion 0.9.0

- Doppeltippen auf Springen oder Ducken verlängert die Aktion auf insgesamt 1,56 Sekunden; Hindernisse prüfen den aktiven Zustand direkt beim Kollisionszeitpunkt.
- Sammelbelohnungen erhalten eine sichtbare Partikelanimation; ausgerüstete Shop-Teile sind im Shop klar markiert und mit ihrer eigenen Akzentfarbe hervorgehoben.
- Die Story bietet ausschließlich zwei feste Lebenswege: ARM BLEIBEN und REICH WERDEN. Freies Bearbeiten, Importieren und Erstellen weiterer Wege ist entfernt.
- Android-Testpaket erhält eine eigene 0.9.0-App-ID, damit 0.8.0 parallel installiert bleiben kann.


## Testversion 0.9.5

- Die Rennsteuerung ist jetzt in den Einstellungen auswählbar: **Wischsteuerung**, **Bildschirmtasten** oder **Bewegungssteuerung**. Beim ersten Start erscheint die Auswahl automatisch; später lässt sie sich jederzeit in den Einstellungen ändern.
- Die vier Bildschirmtasten bleiben sichtbar, solange die Bewegungssteuerung nicht erfolgreich kalibriert ist. Bei fehlendem oder ausbleibendem Sensorsignal bleibt die Tastensteuerung als Rückfall erhalten.
- Die gewählte Steuerungsart und die Sensorempfindlichkeit werden lokal gespeichert. Bei Wischsteuerung sind die vier Bildschirmtasten ausgeblendet. In den anderen Modi bleiben Wischgesten als zusätzliche Rückfallebene verfügbar.
- Android und Web verwenden dieselbe Steuerungslogik.

## Testversion 0.9.2

- Neue, gut erreichbare Touch-Steuerung für Rennen: Links/Rechts zum Spurwechsel sowie getrennte Sprung- und Ducktasten. Zweimaliges Tippen auf dieselbe Aktion verlängert sie auf die doppelte Dauer. Die Steuerknöpfe werden nur in Rennen angezeigt, nicht in der offenen Stadt.
