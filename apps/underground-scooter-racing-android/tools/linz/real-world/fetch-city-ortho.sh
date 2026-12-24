#!/bin/sh
# Stadt Linz Orthofotos 2023 official TIFF/TFW tiles, CC BY 4.0.
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$ROOT"; mkdir -p raw
for id in 5335-12-3 5335-22-3 5335-30-1 5336-49-3 5336-57-2 5336-57-4 5336-59-1 5336-74-4 5335-27-1 5335-36-1 5336-57-1 5336-65-2 5336-73-2; do echo "$id"; done | xargs -P 4 -I{} sh -eu -c '
 id="$1"; for ext in tfw tif; do path="raw/$id.$ext"; if [ ! -s "$path" ]; then curl -fsSL --retry 2 --max-time 150 "https://data.linz.gv.at/katalog/geodata/orthofotos/2023/$id.$ext" -o "$path.partial"; mv "$path.partial" "$path"; fi; done
 gdalinfo -json "raw/$id.tif" > "raw/$id.gdal.json"
 gdal_translate -q -b 1 -b 2 -b 3 -r average -outsize 640 512 -of JPEG -co QUALITY=86 -co WORLDFILE=YES "raw/$id.tif" "ortho-$id.jpg"
 echo "DONE $id $(wc -c < "ortho-$id.jpg") bytes"
 ' sh {}
python "$ROOT/build-city-ortho-manifest.py"
