# Real Linz geometry: solarCity pilot

This is an isolated visual prototype, **not** a drivable game map or a claim of GTA V-quality rendering. Existing gameplay and collision data are untouched. It is the basis for replacing generic shells with real city geometry.

## Data, license, modifications

[Datenquelle: 3d.linz.at](https://3d.linz.at/) / Stadt Linz, 2025 CityGML (LoD3). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); licensing/source details: [Stadt Linz 3D](https://www.linz.at/stadtentwicklung/linz3d.php).

Source tile [M_5335223.gml](https://data.linz.gv.at/katalog/geodata/3d_geo_daten/2025/M_5335223/M_5335223.gml), retrieved 2026-12-24. SHA256 `6dcd7a6408a1442583a7892eab2ce76833875f22ea27b064859a3cf5a51c9aec`. The CityGML header labels the CRS unknown; EPSG:31255 is inferred from Linz metadata and verified against the geographic center. Origin E 76309.319, N 347127.651, H 248 m; local coordinate conversion east→X, height→Y, north→−Z. Bounding box intersects a 120 m circle around Lunaplatz. Complete selected structures preserved; polygons projected and constrained Delaunay triangulated with area and original-vertex checks. Coordinate rounding to millimetres. Original file not republished here. No images or additional texture material fabricated. The neutral preview ground is a visual plane, not actual terrain.

## Reproduction

Run in the Android app directory, with Python 3, GEOS C library (constrained Delaunay), Node and existing npm dependencies. No paid service or remote runtime needed:

```sh
curl -fsSL 'https://data.linz.gv.at/katalog/geodata/3d_geo_daten/2025/M_5335223/M_5335223.gml' -o /tmp/M_5335223.gml
python tools/linz/import-linz-gml.py /tmp/M_5335223.gml --mesh > tools/linz/solarcity-prototype.json
node tools/linz/mesh-check.mjs tools/linz/solarcity-prototype.json
node tools/linz/build-preview.mjs
```

Open `tools/linz/SolarCity-3D-Prototyp.html` in a WebGL-capable browser. All geometry and renderer are embedded. Verification: 239 selected Building elements, 6,383 surfaces (38 with holes), all triangulated; 17,715 triangles, 17,954 vertices, four material groups, ~180 KB gzip mesh. No textures in this GML. Real device FPS and game collision not verified by this asset check.

## Next stages

The four requested locations have actual source-tile coverage: solarCity M_5335223, Kleinmünchen M_5335271, Auwiesen M_5335342 (adjacent tile needed), Ebelsberg M_5335361. The source endpoints use the same path pattern. Before integrating any playable district, acquire the verified road graph (e.g. [GIP](https://www.gip.gv.at/)), actual terrain `H_5335223`, and validate building footprint collision geometry, waypoint routing, spawn/garage anchors and mobile LOD. Keep datasets and their respective licenses distinct. Don't overlay real models on the procedural grid or imply that an untextured building mesh is already a playable world.
