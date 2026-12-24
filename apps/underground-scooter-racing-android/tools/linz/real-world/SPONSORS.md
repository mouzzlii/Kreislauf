# Linzer Standortwerbung – Offline-Modul

## Was tatsächlich implementiert ist

- Geprüfter Standort einer virtuellen Ladenfront und separat geprüfte Schildposition im gemeinsamen Koordinatensystem EPSG:31255: `x = easting − 76309.319`, `z = 347127.651 − northing` (Süd positiv). Keine Verwendung von Google Maps/Street View.
- Lokale Slot-Laufzeitlogik: Ein Partnerlogo erscheint ausschließlich während eines bestätigten bezahlten, genehmigten Kampagnenzeitraums; nicht gebuchte oder abgelaufene Slots tragen neutral `WERBEFLÄCHE FREI`. Jeder sichtbare Partner erhält den Hinweis `ANZEIGE`.
- Tatsächlich gerenderte Three.js-Schildgeometrie mit zur Ladenfront passender Ausrichtung, einstellbarer Höhe und Größe, Logo als lokales Raster (PNG, JPEG oder WebP), korrekter Seitenrelation und freigebbaren GPU-Ressourcen. Das Schild ist nicht kollisionsrelevant; die korrekte Position vor dem befahrbaren Geh-/Straßenbereich ist bei Kartenintegration gesondert zu prüfen.
- Optionaler, geschäftsseitig freigegebener externer HTTPS-Ziel-Link. Keine automatischen Weiterleitungen, Remote-Logos, fremden SDKs, Impression-/Click-Tracking, Query-Parameter oder Nutzerkennungen. Ein `Website öffnen (extern)`-Button ruft nur bei einer echten Nutzeraktion den vom Host gelieferten Handoff auf.
- Optionales, genehmigtes Offline-360°-Tourmanifest. Bis zu drei lokale equirektanguläre Panoramen mit eigener Rechtefreigabe. Datenvalidierung, Click-Handoff und separater lokaler Three.js-Panorama-Viewer sind implementiert. Er erscheint erst nach bewusstem Klick, unterstützt Ziehen/Wischen, Pfeiltasten, vorige/nächste Ansicht und Schließen. Reale Händleraufnahmen sind nicht enthalten.
- Bewusst leeres ausgeliefertes Manifest: Noch keine Buchung, kein tatsächlicher Laden, kein Geschäftspartner und kein reales Logo wurden abgesprochen oder integriert. Die Testfixtures sind rein synthetisch und werden nicht ausgeliefert.

## Schnittstelle und Einbau

```js
import { createSponsorTourViewer } from './sponsor-tour-viewer.mjs';
import { createSponsorBillboards, createSponsorInfoPanel, activeSponsorPlacements,
         EMPTY_SPONSOR_MANIFEST } from './sponsor-placements.mjs';

// Der konfigurierte Pack muss auf Betreiberseite redaktionell geprüft und freigegeben sein.
const signs = createSponsorBillboards(THREE, scene, EMPTY_SPONSOR_MANIFEST, {
  now: new Date(),
  bounds: {minX, maxX, minZ, maxZ}, // Grenzen der tatsächlich geladenen Karte
  elevationAt: (x,z) => terrainHeightAt(x,z), // oder ohne Callback für ebene Vorschau
  include: (slotId,x,z) => belongsToLoadedChunk(x,z),
});
// Beim Entladen/Neuladen: signs.dispose();

// Bei Annäherung an einen aktiven Partnerstandort, optional statt Popups:
const panel = createSponsorInfoPanel(manifest, placementId, {
  now: new Date(), bounds: {minX, maxX, minZ, maxZ},
  openExternal: (approvedUrl, slotId) => showHostExternalLinkConfirmation(approvedUrl,slotId),
  showTour: (approvedLocalScenes, slotId) => createSponsorTourViewer(THREE, approvedLocalScenes, {
    onClose: () => resumeMapInput(),
  }),
});
if (panel) hud.append(panel);
```

Das Info-Panel wurde in Node als DOM-Testdouble geprüft. Die Board-Geometrie wurde mit der im Projekt gepinnten Three.js-Version in Node geprüft. Der 360°-Viewer wurde zusätzlich in einem echten Chromium/WebGL-Software-GPU-Browser mit rein synthetischem, nicht ausgeliefertem Raster geprüft; Hardware-/Endgerätetest und Host-Einbau bleiben separat nachzuweisen. Das Modul lädt nichts aus dem Internet. Eine Website lädt erst infolge expliziter Nutzerinteraktion im Host. Die optionale Host-Funktion bei iframe-Nutzung soll selbst ausschließlich die aktuelle freigegebene Ziel-URL des jeweiligen aktiven Slots akzeptieren; keine beliebigen `postMessage`-URLs übernehmen. Im Sandbox-Fall externen Link im Host mit klarer Schaltfläche bestätigen lassen (kein automatisches `window.open`). Auf einem normalen Link `target=_blank` und `rel=noopener noreferrer` setzen. Externe Websites sind eigenständige Drittseiten und können ab dort eigene Cookies/Weiterleitungen verwenden.

`activeSponsorPlacements()` nicht bei jedem Frame aufrufen; einmal pro Kampagnen-Pack oder Tageswechsel. Datum ist bewusst der lokale UTC-Gerätetag, nicht eine serverseitig geschützte Zeit. Offline-Buchungen erfordern für Neuaktivierung ein signiertes/vertrauenswürdiges App- oder Kartenpaket; Gerätezeitmanipulation ist offline nicht sicher verhinderbar. Für produktive Echtbuchungen wäre später ein eigener, ausdrücklich freigegebener Backend-/Adminprozess nötig. Keine Online-Payments oder Server wurden eingerichtet.

## Manifestvertrag (nur synthetisches Schema-Beispiel – keine echten Daten)

```jsonc
{
  "version": 1,
  "frame": { "crs": "EPSG:31255", "originE": 76309.319, "originN": 347127.651, "axis": "x-east,z-south" },
  "placements": [
    {
      "id": "eindeutige-slot-id",                      // max. 80 ASCII-Zeichen wie IDs
      "status": "booked",                            // oder "available" ohne campaign
      "site": {
        "address": "Öffentliche Geschäftsanschrift",
        "easting": 0, "northing": 0,                 // Platzhalter UNGÜLTIG; amtlich/offen/eigen geprüft
        "verificationMethod": "owner-location-approved", // surveyed | open-address-dataset
        "verificationRef": "opaker-oeffentlicher-pruefverweis",
        "verifiedOn": "2026-12-24"
      },
      "board": {
        "easting": 0, "northing": 0,                 // separat exakt vermessene Position, max. 30m zum Standort
        "yaw": 0,                                     // Radiant um Y, plane normal +Z; tatsächliche Frontausrichtung
        "heightAboveGround": 2.5, "width": 2, "height": 1
      },
      "campaign": {
        "campaignId": "eindeutige-kampagnen-id",
        "displayName": "Freigegebener Handelsname",
        "paymentStatus": "confirmed",
        "logoApproval": "confirmed",
        "locationApproval": "confirmed",
        "approvalRef": "opaker-oeffentlicher-freigabeverweis",
        "startsOn": "2026-12-24", "endsBefore": "2027-01-24",
        "logo": { "assetId": "freigegebenes-raster", "mime": "image/png", "base64": "..." },
        "website": { "approval": "confirmed", "approvalRef": "opaker-link-freigabeverweis", "url": "https://example.com/shop" },
        "tour": { "approval": "confirmed", "approvalRef": "opaker-tour-freigabeverweis", "scenes": [
          { "id": "raum1", "title": "Freigegebene Aufnahme", "type": "equirectangular-360", "image": {"assetId": "freigegebenes-panorama", "mime": "image/jpeg", "base64": "..."} }
        ] }
      }
    }
  ]
}
```

Aktivierung: `startsOn ≤ UTC-Tag < endsBefore`. Ungültige einzelne Plätze werden vollständig ausgelassen, doppelte IDs auf beiden Seiten ebenfalls; falscher Rahmen und zu großer Pack sperren das Gesamtmanifest. Koordinaten und Größe müssen gültig, Ort vor Freigabe geprüft und Schildentfernung innerhalb 30 m sein. Der Host muss zusätzlich die reale Kartenabdeckung und den befahrbaren Raum prüfen. Logo-Raster je ≤192 KiB eingebettet (maximal 2048 px je Dimension und 1 MP beim Render-Laden), Tourbilder je ≤512 KiB, 2:1-Panorama-Seitenverhältnis (1,9–2,1) und max. 4096×2048 Pixel beim Render-Laden, gesamter eingebetteter Pack ≤9 MiB decodiert, max. 500 Slots. Die Datenvalidierung ersetzt weder echte Einwilligung noch Prüfung des Bildinhalts/Markenrechts. Die Freigabe-Referenzen sind nur öffentliche opaque IDs; keine Verträge, Rechnungen, Personendaten, internen Kontaktdaten oder Zahlungsdaten im App-Paket einbetten. Auch für die nicht aktiven Kampagnen dürfen private oder nicht freigegebene Daten nicht in das verteilte Paket eingebettet werden.

## Sinnvolles Geschäftsmodell ohne aufdringliche Werbung

1. **Standortpartner:** neutraler digitaler Laden wird nach Standort-/Logofreigabe als gebuchter Partner kenntlich gemacht; Logos nur bei bestätigter aktiver Buchung.
2. **Standort + Aktion:** optionaler ausdrücklich geklickter Link zum Geschäft oder Onlineshop (ein vom Händler freigegebener Ziel-Link, keine spielseitigen Trackingparameter). Erst Läden aufnehmen, deren tatsächliche Standort- und Nutzungsrechte geprüft sind.
3. **Virtuelle Ladentour:** gesondertes Angebot erst, wenn der Händler selbst freigegebene Panoramen liefert oder eine Aufnahme ausdrücklich autorisiert ist; reale Innenräume nicht erfinden. Keine identifizierbaren Personen/privaten Unterlagen in ausgelieferten Panoramen.

Abrechnung zunächst fix pro gebuchtem Standort und Zeitraum, unabhängig von personenbezogenem Tracking. Vor realer Akquise einen einfachen Vertrags-/Preisvorschlag mit klarer Laufzeit, Darstellung, Kündigung, Logo-/Bildrechten, Freigabeprozess und Entfernung bei Ablauf vorlegen. Keine Reichweite, Besucherzahlen oder Kaufkonversion versprechen, solange sie nicht gemessen sind. Keine Nachricht an Geschäftspartner, Verträge, Live-Bezahlung oder Veröffentlichungen ohne Daniels ausdrückliche Freigabe.

**Buchungsprozess:** öffentliches Geschäft lokalisieren → tatsächliche Standort-/Logo-/Werbeberechtigung schriftlich prüfen → Ziel-Link und optionale Tour prüfen → Vertrags-/Zahlungsstatus außerhalb des öffentlichen Packs verwalten → genehmigten öffentlichen Kampagnenpack formularisch erzeugen → im Spiel QA-Prüfung mit realer Position, Kollision, Datum, Datenschutz und Offline-Rendering → erst nach Freigabe ausliefern. Bestehende physische Plakatflächen sind nicht ohne deren Betreiberzustimmung vermarktbar; die hier beschriebenen Plätze sind ausschließlich virtuelle Spielwerbung.

## Prüfungen

`node --test sponsor-placements.test.mjs sponsor-tour-viewer.test.mjs`: 18/18 bestanden (12 Platzierung + 6 Viewer). Chromium/WebGL: lokales synthetisches Panorama, Kameradrehung, Pointer/Tastatur, Raumwechsel, Portrait-/Landscape-Resize, Schließen; 0 Netzwerkrequests oder Page Errors. Synthetische Geschäftsdaten bewusst getrennt vom leeren Auslieferungsmanifest; keine extern kontaktierten Unternehmen, keine realen Partner, keine Gebühren/Dienste. Beim Repository-Einbau den relativen Drei.js-Testimport auf die dort gepinnte dependency `three` umstellen und die Tests erneut ausführen.
