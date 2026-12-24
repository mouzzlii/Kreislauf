#!/bin/sh
# Stadt Linz Orthofotos 2023, CC BY 4.0, exact four-tile crop. Requires GDAL.
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
for id in 5335-21-4 5335-22-3 5335-29-2 5335-30-1; do
 for ext in tif tfw; do curl -fsSL --max-time 120 "https://data.linz.gv.at/katalog/geodata/orthofotos/2023/$id.$ext" -o "$id.$ext"; done
done
cat > checksums <<'SUM'
bc9e99d17f3bd2510873bc857850f22c0c3a2f0a5314ea594b5ef247a5ba5cf4  5335-21-4.tif
8d6c136fe69353d7746629780659a046e63e462a2f8c08ae275242306e0760fc  5335-22-3.tif
2433a2f7fd8a115a88d8641e0f60ee33349fe93404e3c441230e105ba94891d6  5335-29-2.tif
c737b48f0e4d3d2739d7ce2ffcd6b5e4d75c0b8ff4a2f5a2f813ac168477b3af  5335-30-1.tif
de03c6317aeae8fc0b08d51d75d5337848b9c59466ca5e657a55b3b6e7c75e47  5335-21-4.tfw
660f4ca3695eed8636a50490bf6c8972e9f967dd34d4c4d6522eb744e546bd7b  5335-22-3.tfw
7959419d65cb106c5316403dbf05972b24257d52b5fff84e650ff4bef596458b  5335-29-2.tfw
89a9891d647a188415b5c5040e6398cfb2eb9f1929b9a7dda773db07947865ee  5335-30-1.tfw
SUM
sha256sum -c checksums
gdalbuildvrt -a_srs EPSG:31255 ortho.vrt 5335-21-4.tif 5335-22-3.tif 5335-29-2.tif 5335-30-1.tif
gdalwarp -s_srs EPSG:31255 -t_srs EPSG:31255 -te 76226.4 346997.4 76500.2 347277.2 -tr .2 .2 -r near -dstalpha -of GTiff ortho.vrt solar-crop.tif
gdalinfo -json -stats solar-crop.tif > stats.json
python - <<'PY'
import json
r=json.load(open('stats.json'));a=r['bands'][3];assert a['minimum']==a['maximum']==255, 'Uncovered mosaic area'
assert r['size']==[1369,1399],r['size']
PY
gdal_translate -b 1 -b 2 -b 3 -r bilinear -outsize 1024 0 -of JPEG -co QUALITY=87 solar-crop.tif "$here/solar-ground.jpg"
