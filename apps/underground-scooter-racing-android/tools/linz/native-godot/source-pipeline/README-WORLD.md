# Linz Native – Hauptplatz, Godot 4.8 (Originalquellen-Sektor)
Technischer nativer 3D-Sektor, kein fertiges Underground Scooter Racing. Originaldaten bleiben metrisch registriert, nicht fiktiv vergrößert oder nachgestaltet. Dieses separate Projekt dient als reproduzierbarer Engine-Machbarkeitsnachweis; Browser-/Android-Bestandsspiel nicht verändert.

## Tatsächliche, lizenzierte Daten und Grenzen
- 410×410m offizielles DORIS-Gelände (DGM10m), unveränderte metrische X/Z/Y, EPSG31255/5778; Szene lediglich um (-5550,0,-5280) lokal verschoben.
- 35 echte CityGML-Fotofassadengebäude/Wahrzeichen, 14 originale Fototexturatlanten, 573 amtliche/OSM-Grundrisskörper aus bestehendem Index; schematische Massing-Modelle mit generischen CC0-Materialien, keine erfundenen Foto-Fassaden.
- Amtliche Dreifaltigkeitssäule (131 Originalteile, 135 Originalfotos, 135.296 Originaldreiecke). Originale Lage und Höhe, keine Normierung. Kollisionsproxy aus konservativer originaler horizontaler Mesh-Projektion, kein zentimetergenauer Bodenvermessungsnachweis.
- 2048² Ortho-Komposit aus 6 Originalquellen einschließlich nativer Hauptplatz-/Taubenmarkt-Crops. Direkter Originalquellenbezug, Pixelgröße des Komposits ~0,20m, ursprüngliche Auflösung je Teilausschnitt unterschiedlich. Sichtbare originale Bodenfarben/-markierungen bleiben erhalten.
- Straßenflächen entlang tatsächlicher registrierter OSM-Polygone: 19.362,05m² im Sektor, 5.510 Dreiecke. 1.814,71m² zusätzliche Flächen (1.253 Dreiecke) aus ausdrücklich kartierten Breiten und Oberflächen, die als abgeleitete Buffer (keine vermessenen Bordsteinkanten) erkennbar bleiben. Gelände-Oberfläche exakt in DGM10m-Zellen/Dreiecke geschnitten, kleine Z-Auflage nur gegen Flimmern. Keine erfundenen Bordsteine/Verkehrsschilder.
- Original-Geoorthofoto als Grundfarbe, echte lizenzierte generische CC0 Material-Normal-/Rauheitsdetails auf eigener metrischer UV-Ebene. **Nicht die exakte fotografische Nahaufnahme jedes Pflastersteins.** Bei 10m DGM sind einzelne Bordsteinhöhen unbekannt. Keine Behauptung einer exakten Street View-Reproduktion. Keine Google-Daten, GTA-Assets, generierten Bilder.
- Geometrie-Nachweis: sector.json zählt exakt Quelle/Fläche/Dreiecke, 55 Mesh-Gruppen, 181.416 Dreiecke, 20.765.812 Bytes GLB. Visual-only surface_* und monument_* (außer monument_collision) nicht in Physik duplizieren; monument_collision verbergen und kollidieren lassen; übrige Geometrie native statische Dreieckskollisionen.
- Bezug und Wiederverwendung: Datenquelle 3d.linz.at (CC BY 4.0), Stadt Linz Orthofotos 2023 / basemap.at (CC BY 4.0), Land Oberösterreich DORIS DGM10m (CC BY 4.0), OpenStreetMap-Mitwirkende (ODbL), BBBike. Generische echte Material-Fotoscans von Poly Haven, CC0. Genaue Quellen und Lizenznachweise in licenses/.

## Reproduzierbare Konvertierung
Quelle ist öffentliches Repository mouzzlii/Kreislauf, Branch work/usr-linz-openworld-quality-20261224, Commit c4edda2aa9ab3662350eed159613da8447713927. Originaldaten in apps/underground-scooter-racing-android/tools/linz/real-world/data.
Voraussetzungen: Node.js, die dortige App-Abhängigkeit three, Python 3 mit NumPy und Pillow. Im ZIP-Ordner ausführen:
  src=/pfad/zur/app/tools/linz/real-world
  node extract-slice.mjs "$src"
  node geometry.mjs /pfad/zur/app/node_modules/three/build/three.module.js "$src"
  python make_glb.py "$src"
Die Konvertierung baut project/city.glb samt project/sector.json aus den Originaldaten. Die Zwischen-JSON-Dateien sind nicht nötig, um den gelieferten GLB zu spielen. Der Sektor bleibt 410×410m. Native GPU-/Mobil-FPS, Qualität auf Pixel/ProBook, Produktreife oder GTA-Qualität werden nicht behauptet.
