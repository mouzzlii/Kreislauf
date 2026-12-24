# Linz corridor data (OpenStreetMap)

**Attribution:** © OpenStreetMap contributors; PBF extract by BBBike. [OSM copyright and licence](https://www.openstreetmap.org/copyright). Adapted road/path/tram database: [Open Database Licence (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/). The companion game, independently authored code, and separate City of Linz data are not represented as OSM content. The distributed `linz-corridor.json`/`.gz` is the derived database and must remain available to recipients under ODbL 1.0. Include the attribution clearly in the map UI and game credits, with link to original source/copyright and access to the adapted database. This document and source metadata must accompany any distributed derivative.

## Provenance and reproducibility

- Download: [BBBike Linz PBF](https://download.bbbike.org/osm/bbbike/Linz/Linz.osm.pbf), unaltered source, fetched 24 Dec 2026 UTC. HTTP Last-Modified 19 Dec 2026 16:39:50 GMT; Content-Length 52,144,976 bytes. SHA256: `8394df0a8889e4a612c7721a82fb8d89d3b1ddfb585dd3d0b35027d1a35aa1bb`. BBBike periodically replaces the same URL; compare hash before rebuilding an exact historical package. Do not commit the raw PBF to a project requiring only this adapted extract.
- The extracted rectangular WGS84 bounds are south 48.235, west 14.25, north 48.34, east 14.375. A segment intersecting the box retains both genuine original OSM endpoints; small boundary overhangs are intentional. Each included way fragment preserves its original way ID, original node IDs ordered exactly as in the PBF, and original selected tags. No fabricated intersection nodes and no source imagery. Numeric widths, direction and layer may be inferred when tags absent and are not a survey of carriageway geometry; `widthInferred`, `tags`, and original IDs preserve the distinction. Real routes outside the cut can be incomplete.
- Coordinates are projected to EPSG:31255 (MGI / Austria GK Central) using pyproj/PROJ; code emits the specific last-used operation, PROJ pipeline and stated accuracy. Origin easting 76309.319, northing 347127.651, ground reference 248 m; local x=e−76309.319, z=347127.651−n. Source OSM node coordinates are rounded to 1 mm in projected local coordinate storage. This doesn't imply survey-grade accuracy; selected transformation states 1.5 m accuracy.
- Source relation member order is retained for tram ways and available stops; contiguous line runs are formed only on equal original endpoint IDs. Other relation members outside the bounds may be absent. Relation coverage does not claim a live service, exact timetable, or complete network outside this extract. Ground layer, bridge and tunnel metadata come from OSM; actual physical elevations are not modeled by the road dataset.
- `drivable` is a design/validation filter, not legal road navigation advice: tram-only, tunnels and `bicycle=use_sidepath` are excluded from verified routes. Motorways/trunks, motorroad=yes, nonpermitted paths and known restricted bicycle/access tags are excluded at extraction. `oneway` is normalized to -1 reverse, 0 both ways, +1 forward using retained tags. Road junctions connect only through the same actual OSM nodes (not geometric intersection). Named anchors snap to the largest play-connected component nearest original OSM reference nodes, and snap distances are included. Nibelungenbrücke is an actual sidepath endpoint; Wiener Straße and Landstraße use real nodes on the named street. This game adaptation is not a real-world bicycle/scooter routing service.

The road data are separate from the independent city-model and licensed textures. If OSM-derived data are published, distribute this adapted database without technical restriction under ODbL. Keep any unrelated data as separate sources and preserve original source notices.

Rebuild with Python 3.12; install `osmium==4.4.0 pyproj==3.8.0` in a temporary environment, download and verify original PBF, and run:

```sh
python -m pip install osmium==4.4.0 pyproj==3.8.0
curl -fL 'https://download.bbbike.org/osm/bbbike/Linz/Linz.osm.pbf' -o Linz.osm.pbf
sha256sum Linz.osm.pbf
python extract_linz_corridor.py Linz.osm.pbf linz-corridor.json
python validate_linz_corridor.py linz-corridor.json
```

## Water-area adaptation

`linz-water.json` / deterministic `.json.gz` are separate ODbL-derived geometry from the same raw OSM PBF. Original `natural=water` or `waterway=riverbank` polygons (ways and assembled multipolygon relations) retain exact source ring node IDs, projected vertices, holes, original source tags and original names. 213 intersecting water polygons, 9 holes and 8,047 points were exported with no invalid rings dropped. Some long river polygons extend beyond the rectangular selection; rendering may crop them to the map bounds. No guessed river widths or physical water levels are provided. Unnamed Donau polygon OSM way 4612157 is identified for display separately through 786 interior samples of six actual original centerlines named Donau; its original name field remains unmodified. Four Traun polygons carry original names. Run `python extract_linz_water.py Linz.osm.pbf linz-water.json linz-corridor.json` after the corridor extraction.

For an independent source-level audit (all retained node IDs, original contiguous way-node subsequences and exact source tags), run `python validate_pbf_source.py Linz.osm.pbf linz-corridor.json`. Projection storage-rounding error is validated separately from source coordinate accuracy.
