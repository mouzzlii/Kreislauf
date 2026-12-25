# Native Optik – geprüfte Integrationsdateien

Native Godot 4.8 (Originalprojekt eines realen Linz-Ausschnitts). Die reale
Quellgeometrie, Stadtfoto-Atlanten und kartierten Straßenflächen werden nicht
verändert. Kein KI-generiertes Bild und kein neues Google-Bildmaterial.

## Dateien
- `project/native_lighting.gd`; in der Hauptszene `add_scene_lighting()`:
  `preload("res://native_lighting.gd").configure(self)`
- `project/visual/native_street.gdshader`: tatsächliche registrierte
  Orthofoto-Farbtextur auf UV0, generischer real fotografierter CC0-Normal-
  Rauheits- und AO-Scan auf UV2 (Meter-/Materialmaßstab). Godots glTF-Importer
  ignoriert die abweichenden UV-Set-Angaben für Normal/Roughness. Der Shader
  ersetzt ausschließlich bekannte Straßenmaterialien und verwendet dessen
  ursprüngliche eingebettete Texturobjekte mit UV2. Keine Übermalung der
  tatsächlich sichtbaren Straßenspurmarkierungen/Randlinien.
- `project/visual/sky-photo.jpg`: vorhandenes, CC0 lizenziertes
  Poly Haven **Kloppenheim 03 (Pure Sky)**, Greg Zaal/Jarod Guest;
  https://polyhaven.com/a/kloppenheim_03_puresky
  SHA256 700ff945e844a5669d3e8b92ed51962527243c44035ef471057b0ceedf82bf31.
  Generischer LDR-Himmel, **nicht Linzer Wetter/Zeit/Originalhimmel**.
- `project/native_scooter_mesh.gd` und `visual/scooter-rider.glb`,
  `visual/scooter-cockpit.glb`: eigene bereits bestehende Scootergeometrie
  aus `real-linz-scooter.mjs`, ohne Änderung der Metermaße; 19.904/14.492
  Dreiecke und 18/15 Materialien. Modell bleibt stilisiert, kein echter
  Fotoscan. Exporte reproduzierbar mit `export-scooter.mjs APP_PATH OUT_PATH`.
- Headless-Tests: `check-native-visuals.gd`, `check-native-streets.gd`.

## Grafikprofile
`--quality=battery|balanced|high` nach `--` bei Start über Godot.
Standard balanced. Alle behalten die echten Farbtexturen/Geometrie.
Battery reduziert MSAA und Schattenreichweite (80m statt 115m), high nutzt
höhere Filterung und vier Schattenkaskaden (145m). Im modernen Renderer
optionale Render-Skalierung bei battery und Desktop-Forward+-SSAO bei high.
Keine behaupteten FPS oder GPU-Ergebnisse. Originalfoto-Fassaden behalten
ihre Farbtextur exakt; generische Materialdetails sind klar getrennt.

## Reale Validierung
Godot 4.8 Headless: Basisspiel mit Beleuchtung inklusive Charakterkollision und
Touchtest bestanden. Import des aktuellen 3D-Stadtmodells: 2 echte
Straßenmaterialien auf UV2 umgestellt, 0 fehlgeschlagen; originale
Farb-/Normal-/Rauheits-/AO-Texturobjekte sowie Geometrie- und UV-Werte geprüft.
Headless-Tests überprüfen Materialien, Maße, Metadaten und Shader-Zuweisung,
**nicht tatsächliche GPU-Pixel oder GPU-Shader-Kompilierung**. Godot
DisplayServer=headless, Renderer gl_compatibility, RenderingDevice=null,
keine /dev/dri/Vulkan-ICD im Cloud-Rechner; kein visuell geprüfter Render
und keine physische Android/Windows-GPU-Prüfung. Das Originalbild der
fotografierten Architektur ist in den echten Quelldaten, nicht aus
Google Street View. Die 3 vorhandenen lizenzierten Panoramax-Street-Photo-
Punkte liegen außerhalb dieses 410×410m-Sektors (mindestens 136m entfernt).
Es fehlt die flächendeckende lizenzierte Straßenfotografie aus Bodenhöhe.
