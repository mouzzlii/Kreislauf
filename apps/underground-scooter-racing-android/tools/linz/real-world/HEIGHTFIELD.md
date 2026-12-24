# Echtgelände / DGM10m · Linz (isolated visual prototype)

**Visual-only, not an update to the flat driving game.** Never add this geometry under the existing flat streets/buildings, trees, water or scooters: real terrain varies by ~373m and would pierce them. Bare earth is NOT road deck or tunnel information. Do not claim physical driving elevations or a surveyed CityGML datum alignment.

## Sources / source contract

- Exact official Land Oberösterreich, DORIS 10m DGM: `../linz-terrain-next/linz-dgm10m.json`, `terrain-manifest.json`, source original `linz-dgm10m.f32` and source TIFF crop. CC BY 4.0; dataset https://www.data.gv.at/katalog/dataset/c37b02d1-501f-4001-8f67-891094a4cb7b.
- 951 columns × 1201 rows exact Float32 little-endian absolute H, NW-first pixel CENTER, 10m spacing; EPSG:31255 horizontal, EPSG:5778 vertical; X east, Z south, Y up. Source origin E=76309.319, N=347127.651, H=248. Local range X -8329.319…1170.681, Z -9182.349…2817.651, local heights -5.07167…368.06189m.
- Existing actual 13 Stadt Linz orthophotos and real basemap.at overview: `../linz-real-ground/ortho-manifest.json`, `overview-manifest.json`, existing JPEGs. CC BY 4.0, north-up bounds; 14 original images composited into small display textures. No generative imagery.

## API

```js
import {createHeightfield, createTerrainStream, decodeOrthoSources} from './real-linz-heightfield.mjs';
const hf = createHeightfield(actualDgmData);
// Optional additional source-only bridge exclusion for road visual conformance:
// const mask = createBridgeOutlineMask(actualBridgeOutlines,hf.origin);
// hf.sampleSurfacePolyline(points,way,mask);
hf.sampleAbsolute(x,z); // bilinear bare-earth absolute metres, null outside/nodata
hf.sampleY(x,z); // local scene Y = H - 248 (not physics)
hf.featureGround(way,x,z); // explicit visual-only candidate OR special surface rejection
hf.sampleSurfacePolyline([[x,z],[x2,z2]],way,{excludedPoint,excludedSegment}); // densified <=5m visual candidate, null-safe, never physical
const sources = await decodeOrthoSources(existingGroundData);
const terrain = createTerrainStream(THREE,hf,{sources,radius:4});
// Add only to a separate visual mode, or once *all* ground-relative assets are aligned.
scene.add(terrain.group); terrain.update(cameraX,cameraZ); terrain.stats(); terrain.dispose();
```

Chunks have 32 × 32 source cells (320×320m), strides 1/2/4/8 (10–80m), original 10m sample perimeter even at coarse LOD, shared computed normals, no cracks. Orthophotos are clipped/composited in metric coordinates; overview precedes tiles; UVs north = top. Default radius 4 chunks; only additions/LOD changes rebuilt, removed meshes/textures disposed. 49 near/medium chunks 35,896 triangles in radius3 test, actual aerial preview radius5 121 chunks/48,384 triangles ~4.98M texture pixels. This is diagnostic only; not Pixel hardware FPS.

## Browser demo

`node build-terrain-preview.mjs` -> `Linz-DGM-Gelaendemodell-Ansicht.html`, no external requests at runtime. Three real existing graph anchor camera points (Urfahr, Hauptplatz, solarCity), drag orbit / wheel zoom. Chromium evidence and 3 screenshots: `python check-terrain-preview.py` and `terrain-preview-browser-audit.txt`.

`node check-heightfield.mjs` -> actual SHA/sample checks, 4,000 independently calculated direct/bilinear checks, 32 unequal LOD seams, 38,304 triangle windings, exact orthophoto clipping, stream reuse/disposal, outside/no data and special-surface exclusions. Actual OSM bridge-mask source polygons: 62, verified 29 overlapping source route segments; no deck height inferred. `heightfield-audit.json` numeric evidence.

## Integration gates

Before a 3D terrain ride can ship, classify every elevated/underground asset from source, align actual road and building ground heights per source, validate bridges (never use bare-earth deck as measured deck), move trees/props/player/camera/water consistently, and rerun physical path/swept collision and browser QA. DGM capture is a true measured source raster, but interpolation cannot establish curb/clearance or undocumented deck height. The min/mean/maximum building/terrain mismatch audit in `linz-terrain-next/terrain-alignment-audit.json` confirms that blanket datum offsets are not justified. No automatic game modification in this work.
