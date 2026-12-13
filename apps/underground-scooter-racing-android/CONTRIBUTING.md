# Contributing to UNDERGROUND SCOOTER RACING

Thanks for helping build the game. The project is designed so that people can change stories and districts without needing to rewrite the 3D racing engine.

## Start with the data files

- `source/story.json`: life paths, chapter titles, narrative text, objectives, hints and virtual chapter rewards.
- `source/world.json`: city limits, road layout, district names, collectible spawn positions and race hotspot positions.
- `source/city-world.js`: procedural city geometry and visual rendering. Most community changes should not need this file.

The game also includes a local Story Studio. It can edit chapter text, create another life path and import/export JSON story files. Exported stories can be shared as files.

## Local development

Requirements: Node.js 20+, JDK 21, Android SDK and a working Gradle installation.

```sh
npm install
npm test
npm run prepare
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

The Android workflow in GitHub Actions performs the same checks and builds a debug APK.

## Pull requests

1. Create a feature branch; do not commit experimental work directly to `main`.
2. Keep story and world content in JSON where possible.
3. Run `npm test` before opening a pull request.
4. Describe the gameplay change, device/performance impact and how it was tested.
5. Do not add copyrighted game maps, music, characters, logos or extracted assets from other games. Create original content.

## Performance targets

The Android build is the baseline. Prefer instanced geometry, shared materials, modest light counts and short draw distances. Test both a desktop browser and a real Android device before describing a feature as device-tested.
