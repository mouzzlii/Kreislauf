# solarCity terrain proof (visual-only)
The independent preview adds actual Stadt Linz 2025 TIN terrain to the existing
2025 CityGML building geometry and 2023 orthophoto. It is not the driving game and
does not define street collisions, building entrances, or physical ground. No
images have been generated.

## Provenance and reproducibility
The four adjacent official terrain tiles listed (with pinned SHA-256)
in `solar-terrain.json` cover exactly the existing orthophoto crop. Source:
[3d.linz.at](https://3d.linz.at/), CC BY 4.0. Download each GML from its listed URL
into one external directory, then run:
```sh
python terrain-import.py /path/to/terrain-tiles solar-terrain.json
python terrain-check.py
node build-terrain-preview.mjs
```
Only the bounded set of four tiles was acquired. The crop crosses both the
west and south boundaries of H_5335223. 415,522 source triangles inspected;
62,555 touch crop bounding box. Every one of 19,458 grid samples falls within
an original source triangle, interpolated from its real three heights using
barycentric weights. No extrapolation or procedural height values. Millimetre
quantization, 1.9986 m sampling spacing. Resampling reduces detail and is not
equivalent to raw TIN collision geometry. 38,360 output triangles cover the
273.8 x 279.8 m crop; altitude range is 248.9228–255.4158 m. The existing
building origin and orthophoto footprint are reused; GML declares an unknown
CRS, inferred from same projected Linz tile numbering and EPSG:31255 imagery.

## QA and physics restriction
The 138 x 141 height grid matches the orthophoto bounds and x-east, y-up,
z-south local axes. All 2,305 vertices assigned to building GroundSurface
fall inside the crop. Nevertheless, their vertical difference from the sampled
terrain has median +2.46m, min -3.38m, max +14.18m; only 901 lie within 1m.
Do not globally offset buildings or use this grid for collision physics until
GroundSurface semantics, vertical datum and building intersections are
independently validated. Chromium WebGL smoke verified that the offline
preview loads all 17,715 building triangles / 38,360 terrain triangles and
the real orthophoto with zero page errors.

## Road network follow-on
[Official GIP metadata](https://mobilitaetsdaten.gv.at/node/324) identifies
ÖVDAT’s network for public roads, cycleways, widths, junctions and traffic
restrictions as CC BY 4.0. The official
[OGD documentation](https://gip.gv.at/assets/downloads/2506_dokumentation_gipat_ogd.pdf)
requires linked attribution “Datenquelle: gip.gv.at”. It recommends Routing
Export NODE/LINK topology for intersections, grade separation and permitted
turns, filtering active status 5; Network GeoPackage EDGE_OGD supplies geometry.
The [official download record](https://www.data.gv.at/datasets/3fefc838-791d-4dde-975b-a4131a54e7c5)
does not expose a verified downloadable regional extract through available
search access; no network data has been acquired or asserted. Use a permitted
official bounded regional extract, verify source SHA, datum, mode and active
status before joining it to terrain. No map-tile scraping or bulk Overpass.
