# Real Linz: solarCity–Urfahr city-model source index and seeded visual chunks

Source: [Datenquelle Stadt Linz, 3d.linz.at](https://www.linz.at/stadtentwicklung/linz3d.php), 2025 CityGML, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The official live 2025 directory has 835 H/M folders. Its `Uebersicht.csv` unexpectedly links 2022 files, so do **not** substitute those URLs. `city-tile-index.json` enumerates available actual 2025 folders inside the road graph's EPSG:31255 bounding rectangle [67997.702,344320.617,77469.344,356293.063]: 345 source terrain tiles, of which 277 also have building source directories. Only downloaded chunks below are local; an index record is not a downloaded model.

Nominal cadastral tile ranges are 625 × 500 m, with row/column and quadrant decoding validated against actual source terrain headers. Buildings can span tile boundaries. The CityGML headers label the CRS `unknown`; EPSG:31255 horizontal is inferred and consistent with official Linz metadata and exact existing orthophoto. The shared scene origin is E=76309.319, N=347127.651, H=248 m; local x=e−E, y=h−H, z=N−n. Heights remain source-relative; no vertical datum or roadway deck elevation assertion.

`M_*-visual.json` eight visual-only chunks, 2,947 distinct source IDs. Approximate LoD1 extrusions from explicit GroundSurface projected polygon rings and source RoofSurface maximum height (3D model source is LoD3); no copied/guessed building boxes, no generated images, no façade textures, no guaranteed footprint of above-ground walls, no physical building collision clearance. Skipped structures and reasons explicitly audited. Coverage is patchy. This is not a finished continuous 3D city. Keep previous full solarCity high-detail 239-building visual pilot intact. Ground polygons can represent different semantics; avoid using these simplified footprints directly for collision. Every file pins the exact downloaded original source SHA256, URL, envelope and byte size.

`H_*-terrain.json` six actual source terrain chunks near solarCity, center, Urfahr and southern corridor, all 19,584 samples covered by original source triangles (566,041 input triangles). Sampling ~10m, quantized to mm; not raw TIN collision geometry. `heightsMm` relative to origin H, row north to south, boundsEN exact. Do not assign roadway bridge/tunnel heights from surrounding ground. Adjacent central source tiles 5336572 / 5336574 disagree on one shared sample by 0.866 m; remaining 63 points agree within 20 cm, median 0. Keep distinct source values and verify seams before a physics mesh. Approximate source ground-min versus sparse-terrain centroid values have medians −0.13 to −0.27 m and large outliers −6.07 to +73.91 m across six matched chunks; no global vertical adjustment is justified. Not physical game ground, not proof of confirmed vertical datum.

## Reproduction

Run in the asset folder with Python 3 standard library, no paid API or remote runtime. Existing source listing is retrieved afresh and downloaded source-file SHA values are recorded. Original full GML files not bundled. Prefer comparing source hashes against the current audited artifacts before publishing revised assets.

```sh
python build-chunks.py --out . --bounds-en 67997.702 344320.617 77469.344 356293.063 \
  --buildings M_5335223 M_5335301 M_5336591 M_5336574 M_5336572 M_5336493 M_5336744 M_5335123
python build-terrain.py --out . H_5335223 H_5336574 H_5336572 H_5336493 H_5336744 H_5335123
python check-chunks.py > chunk-audit.json
```

All local assets passed schema/provenance, finite-coordinate, distinct building-ID, sample-coverage and local metric consistency checks. `chunk-audit.json` reports source seam and ground mismatch diagnostics; physics approval is explicitly false. No protected basemap, Google Maps or Street View used.
