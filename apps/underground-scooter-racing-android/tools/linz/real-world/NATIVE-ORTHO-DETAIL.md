# Native source aerial detail — eight Linz locations

Datenquelle: Stadt Linz, Orthofotos 2023 (CC BY 4.0), official dataset catalog:
https://data.europa.eu/data/datasets/e8be16cf-1dcb-42d5-b0e6-c4172419d761
Original licensed imagery: https://data.linz.gv.at/katalog/geodata/orthofotos/2023/
License: https://creativecommons.org/licenses/by/4.0/

The eight 1024×1024 embedded images use 20cm native source pixels (204.8 × 204.8m each) at:
solarCity, Ebelsberg, Kleinmünchen, Hauptplatz, Urfahr, Ars Electronica Center, Taubenmarkt and Landstraße.
The exact source extent and source TIFF/TFW checksums for every contributing patch appear in the merged data/ortho/ortho-manifest.json. The Landstraße crop is shifted slightly west to stay inside verified available source coverage; it still covers actual start node 64221.
Each crop is cropped/mosaicked on the original integer pixel grid with no source resampling and then encoded as JPEG Q88 (no chroma subsampling). Original imagery remains top-down and includes visible roofs/shadows from the actual source date, so it is not street-level photography or survey-level building texture/appearance; the higher aerial resolution cannot guarantee accurate current street furniture or facades.

Independent verification: GDAL VRT / gdal_translate nearest source grid yielded an identical pre-JPEG RGB SHA-256 on all eight crops, and alpha coverage is complete. JPEG PSNR 35.28–36.48dB; all output hashes and dimensions matched. 8,388,608 source pixels, 335,544.32m² summed area, 3,315,899 JPEG bytes. The eight rectangular detail footprints do not overlap one another.

Reproduction:
1. Download contributing 2023 TIF and TFW files listed in the manifest, preserving basenames in a separate raw directory; do not blindly trust changed server content.
2. Run `python build-native-ortho-crops.py BASE-MANIFEST RAW-DIR OUTPUT-DIR` against the pre-native, 13-tile manifest (including three medium-detail replacements if desired). Existing baseline tiles preserved; native crops appended.
3. `python validate-native-ortho-crops.py OUTPUT-DIR/ortho-manifest.json RAW-DIR` verifies pixel geometry and exact independent GDAL RGB hashes.
4. For this branch's chunk convention use `split -b 150000 -d -a 3` into `filename.jpg.parts/part-NNN` and remove full JPEG duplicates from repository staging. Builder reconstructs ordered parts; SHA-256 from the manifest verifies reconstruction.
5. Rendering must prefer later native crops when overlapping coarse/medium layers. The underlying coarse overview and independent terrain heights are unchanged.

Medium and native detail updates are logically separate but this merged manifest retains three medium-detail full tiles (1600×1280) and appends the eight native crops.
