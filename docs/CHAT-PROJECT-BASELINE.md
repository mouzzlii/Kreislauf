# Projektportfolio und chatbasierter Projektkontext

**Stand:** 29.11.2026  
**Zweck:** Diese Übersicht bündelt bestätigte Projektentscheidungen, kanonische Repositories, Abhängigkeiten, Statusnachweise und offene Aufgaben. Sie ist ein Navigations- und Koordinationsdokument, keine globale Arbeitsverfassung und kein Ersatz für projektspezifische Spezifikationen, Quellcode, Tests oder Freigaben.

## 1. Rolle dieser Projektbaseline und Abgrenzung zum MAINPROMPT

Die globale Arbeits- und Projektverfassung ist ausschließlich **MAINPROMPT 2.2.5** im privaten Repository [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz), Datei `docs/MAINPROMPT.md`. Sie regelt chatübergreifend Arbeitsweise, Autonomie, Recherche, KI-Council, Kosten, Sicherheit, GitHub-Schutz, Qualität und Ergebnislieferung.

Diese Datei ist dagegen die **KREISLAUF-Projekt- und Portfolio-Baseline**. Sie dokumentiert bestätigte Projektentscheidungen, Repository-Zuordnungen, Abhängigkeiten, Statusnachweise und offene Punkte. Sie ist keine zweite globale Arbeitsverfassung und überschreibt den MAINPROMPT nicht.

Für Arbeiten an KREISLAUF gilt:
- Diese Baseline und anschließend die jeweils betroffenen KREISLAUF-Spezifikationen, Aufgaben, Issues/PRs und tatsächlichen Quellstände prüfen.
- Neueste ausdrücklich bestätigte Nutzerentscheidung für KREISLAUF verwenden; ältere Entscheidungen nur als gekennzeichnete Historie behalten.
- KREISLAUF, Menschheitsfamilie und andere Projekte trotz möglicher fachlicher Verbindung mit getrennten Daten-/Berechtigungsgrenzen behandeln.
- Produktanforderungen, Vorschläge, vorhandene Implementierung, automatisierte Tests, externe Prüfungen und Produktionsfreigaben strikt auseinanderhalten.
- Keine Projektfunktion, Anbieterintegration, KI-Antwort, Datenbankverbindung oder Geräteprüfung ohne tatsächlichen Nachweis als vorhanden bezeichnen.

## 1.1 Hosting-Inventar – verifizierter Stand 29.11.2026

**Vercel / SCAN-PROFIT**
- Vercel meldet das aktuelle Production-Deployment als **READY**: `dpl_74dc5RPFLCGmN5PuBuMMWdyvHvXT`, Commit `4f2467da721f42c8e8cc3daf342535d8cea60175`, Branch `main`. Die bestätigten Production-Aliase sind `scan-profit-app.vercel.app`, `scan-profit-app-kreislauf.vercel.app` und `scan-profit-app-git-main-kreislauf.vercel.app`.
- Der aktuelle Commit enthält ausschließlich eine README-Statuskorrektur; daraus folgt kein neuer App-Code-Release. Die dokumentierte App-Version bleibt 2.0.66.
- Direkte öffentliche HTTP-/Ressourcen-/Header- und Android-Praxistests bleiben offen.

**Netlify – drei Sites im verbundenen Konto**
1. `taupe-horse-c341f5` (Site-ID `c8df43af-62dc-47d7-9dca-93163a9adee2`): Production-Deploy READY (Deploy `6b04a6ff113100e4f72fd7b6`), Branch-Metadatum `main`, aber tatsächliche Quelle `drop`, manueller Upload, kein Source-ZIP, kein Commit-Hash; fünf neue Dateien (eine HTML-Seite und vier Assets). Ein Deploy-Preview mit Titel „Repair barcode scanner to automatically capture and search recognized barcodes“ ist READY; Branch `agent-6b049e92d172bd49867013`. Das ist ein Hinweis auf Scanner-Arbeit, aber kein Repository-Zuordnungsnachweis.
2. `radiant-pastelito-38348b` (Site-ID `1c3016a1-57e0-4408-8d12-1de6e82fe0c4`): Production-Deploy READY (Deploy `6b04956ff4b94b14af30d652`), Quelle `api`, Framework `next`, 60 hochgeladene Dateien (fünf generierte Seiten und 55 Assets), Source-ZIP vorhanden, jedoch keine Branch-/Commit-Zuordnung.
3. `leafy-rugelach-bb8373` (Site-ID `1ff9c637-3008-4b55-95ef-9932970123de`): letzter sichtbarer Production-Deploy ERROR (Deploy `6ad7a8f526d455ff95e51363`), Quelle `api`, Framework `tanstack-start`, Source-ZIP vorhanden, Build-Skript mit Exit-Code 2; keine Git-Branch-/Commit-Zuordnung.

**Konsolidierungsentscheidung:** Keine Site wurde umbenannt, gelöscht, neu deployed oder in ihren Zugriffseinstellungen geändert. Die drei Netlify-Sites sind noch nicht eindeutig den kanonischen Repositories/Produkten zugeordnet. Vor einer Zusammenführung müssen Quell-ZIP bzw. Deploy-Artefakte, Projektinhalt, Domain-/Nutzerabhängigkeiten und Git-Herkunft abgeglichen werden. Generische Namen oder ein Scanner-Preview reichen nicht als Zuordnungsnachweis.

## 2. Projektübersicht – bestätigte Chats und aktueller Repository-Abgleich

### TRAKUNA 2.0 – Mehrfachscan, Partnerübergabe und Etikettendruck

**Kanonisches öffentliches Repository:** [mouzzlii/Pakete-Scanner](https://github.com/mouzzlii/Pakete-Scanner). Die historischen Repositories `mouzzlii/Fuck` und das private `multi-carrier-gateway` sind keine aktuelle App-Quelle.

**Neueste bestätigte Produktentscheidung (29.11.2026)**
- Mehrere Pakete nacheinander mit dem Smartphone scannen oder manuell ergänzen.
- Jedes Paket ausdrücklich einem Partner zuordnen; die Auswahl wird nach dem Hinzufügen zurückgesetzt. Zuordnungen können in der Sammelliste korrigiert werden.
- Scans vorübergehend lokal im Cache sammeln, Duplikate abweisen und in einer übersichtlichen Sammelliste zusammenführen.
- Vor jeder externen Übergabe muss der Mitarbeiter die Liste ausdrücklich prüfen und bestätigen.
- Danach die Pakete nach Partner gruppieren, Gruppennummern gemeinsam kopieren und das jeweilige Geschäftskundenportal öffnen. Ohne bestätigte API oder dokumentierten Übergabeweg wird keine automatische Datenübernahme behauptet.
- Das Partnerprogramm liefert das Etikett zurück an TRAKUNA; PDF/Bild wird über Android Teilen (`ACTION_SEND`) angenommen und an Android Print Framework weitergereicht.
- Ein gemeinsamer Drucker kann systemseitig verwendet werden. WLAN/Bluetooth und konkrete Kompatibilität hängen von Android-PrintService, Treiber, Drucker und Firmware ab.
- Die Oberfläche orientiert sich an der W-PHONE-Technologie und bleibt bewusst minimal.

**Ausdrücklich ausgeschlossen**
- Keine Sendungsverfolgung und keine Tracking-Ansicht.
- Keine eigene Lagerverwaltung oder Lagerplatzverwaltung in TRAKUNA 2.0. Ein separates Lagersystem bleibt ein späteres eigenständiges Vorhaben.
- Keine eigenständige Versandbuchung oder Labelerstellung durch TRAKUNA.
- Kein Scraping und keine nicht dokumentierte Portalautomatisierung.

**Partnerprofile im aktuellen Android-Entwurf**
Österreichische Post, Hermes, DPD, GLS, UPS, DHL und FedEx. Es sind Geschäftskunden-Einstiegsseiten, keine verifizierten Carrier-APIs. LogoiX ist nicht Teil der aktuellen Sieben-Partner-Liste.

**Build- und Druckstatus**
- Draft PR [#6](https://github.com/mouzzlii/Pakete-Scanner/pull/6), Branch `trakuna-2.0-hardening`, Head `d095e85420336b8c4d5e96e51ae276b864fa5543`; kein Merge in main.
- CI Run [#46230233422](https://github.com/mouzzlii/Pakete-Scanner/actions/runs/46230233422) vollständig erfolgreich: Unit-Tests, Android Lint, Debug-APK-Build und APK-Prüfung. CI bestätigte Paket-ID `at.trakuna.app`, Version `2.0`, versionCode `2` und APK-Signatur v2.
- Artefakt `TRAKUNA-2.0-Android`, ID `15297314939`; APK 9.788.442 Bytes, SHA-256 `6fa860013013c07f416d05a4c6d7c422d7a8042312d79d4cb4caddec43e6810d`. Debug-Testbuild, kein Release.
- PDF-/Bildannahme über ACTION_SEND: maximal 20 MB; PDF-Signaturprüfung, Bildmaximum 8 MP. Bilder werden ohne Beschnitt auf eine 4×6-Zoll-PDF-Seite gelegt. Keine vollständige PDF-/Malwareprüfung.
- Der PrintDocumentAdapter unterstützt „Alle Seiten“; Teilseiten-Druck wird bewusst abgewiesen. Android Print Framework und der installierte Druckdienst übernehmen die eigentliche Druckerverbindung. Kein direkter RAW-, IPP- oder Bluetooth-Druckcode in TRAKUNA.
- Kein echter Android-Geräte-, Carrier-Portal- oder Drucker-Ende-zu-Ende-Test nachgewiesen. Installation, Kamera-/Barcode-Tests mit realen Paketen, Partnerportal-Rückgabe und Druck auf realer Hardware bleiben offen.


### KREISLAUF – Menschheitsfamilie (ein gemeinsames Produkt)

**Kanonisches Repository:** [mouzzlii/Kreislauf](https://github.com/mouzzlii/Kreislauf). Historische Konzeptquelle: [mouzzlii/Gemeinwohl](https://github.com/mouzzlii/Gemeinwohl); sie wird nicht als zweite aktive Plattform fortgeführt.

**Produktentscheidung (28.11.2026):** KREISLAUF und „Menschheitsfamilie – Der Tausch verbindet uns“ sind **ein gemeinsames Produkt und eine gemeinsame Plattform**. KREISLAUF bleibt technischer Produkt- und Repository-Anker; Menschheitsfamilie ist die übergeordnete gesellschaftliche Vision und Gemeinschaftsidentität. Yspertal/B36 ist die regionale Pilotphase, spätere Gemeinden/Regionen nutzen dieselbe Plattform. Keine zweite App.

**Leitlinien**
- Leitspruch: „Der Tausch verbindet uns“. „Keine Werbung. Kein Geld. Nur echte Verbindungen.“
- Geldloser Austausch von Gütern, Dienstleistungen, Fähigkeiten und Hilfe; Nachbarschaft, Vereine, Schulen, Unternehmen und Gemeinden.
- Marktplatz mit Gesuchen („Ich suche“), Angeboten („Ich biete“) und Angeboten in der Nähe.
- Inseratdetailseiten, weitere Inserate desselben Anbieters, Foto-/Kurzvideoauswahl und regionale Suche.
- Direkter Tausch, Punkte-Tausch und kombinierte Angebote; inserat- und vorgangsgebundene Nachrichten.
- Gemeinschaftspunkte und Fonds sind nicht auszahlbar und kein Geld. Keine Nutzer-zu-Nutzer-Geldtransfers.
- „3 Punkte 1 Ort“, Treuhand, Moderation, Profile und mobile Bedienung gehören zum Zielbild; produktive Punkte-/Treuhandvorgänge bleiben bis zur gesonderten fachlichen, rechtlichen und technischen Abnahme gesperrt.
- Finanzierung durch freiwillige Sponsoren-/Partnerbeiträge bleibt Konzept, nicht als gesichert ausgeben.

**Technischer Stand**
- Verbindliche Produktbaseline: [docs/KREISLAUF-MENSCHHEITSFAMILIE/PROJECT_BASELINE.md](KREISLAUF-MENSCHHEITSFAMILIE/PROJECT_BASELINE.md).
- main ist eine Demo-/Entwicklungsbasis; Preview-Funktionen nicht als Produktionsabnahme ausgeben.
- App-Code verwendet PGlite oder Neon/Postgres über DATABASE_URL; Supabase ist nicht automatisch angebunden.
- Authentifizierungslose Demo darf nicht öffentlich betrieben werden.
- Gemeinwohl bleibt historische Konzeptquelle; Inhalte vor einer späteren Archivierung prüfen und sichern.


### SCAN-PROFIT – Reseller-Cockpit

**Repository:** [mouzzlii/SCAN-PROFIT](https://github.com/mouzzlii/SCAN-PROFIT)

**Ziel:** Eigenständiges, deutschsprachiges und Österreich-fokussiertes mobiles Reseller-Cockpit. Unabhängig von INSERAT-PROFI AI; keine Laufzeitabhängigkeit und keine gemeinsame Datenbank.

**Umfang:** Barcode-/Produkteingabe, Einkaufskalkulation, Bestand, Käufe/Verkäufe, Gewinn-/Lageranalyse, Suchradar, JSON-Backup und CSV-Export. Local-first ohne Benutzerkonto und ohne Cloud-Synchronisierung.

**Nachweisbarer Produktionsstand**
- README führt Version 2.0.66; Release-Verifikation vom 25.11.2026 dokumentiert 155/155 Tests, statischen Build und Smoke-Test als bestanden.
- Production-Deployment für Commit `a40045f168289c3a43e13c90935a5150fc41010b` als Vercel READY dokumentiert.
- Draft PR [#20](https://github.com/mouzzlii/SCAN-PROFIT/pull/20), Head `6100ab4280cbd6dffae9fe2c5cbaeb9a1c6f2623`: Architektur und Datenverträge für Produktidentität, GTIN-Prüfung, Angebots-/Versandkosten, Hersteller-Alternativen und quellenbasierte Qualitätsbewertung.
- Draft PR [#21](https://github.com/mouzzlii/SCAN-PROFIT/pull/21), Head `71534cd8f2a874de57d6fe4b7140475680480695`: manuelle Preisvergleichsoberfläche mit Gesamtpreis inkl. Versand/Pflichtgebühren sowie EUR/kg, EUR/L und EUR/Stück; genaue Produktvariante ist Pflicht.
- Preise werden manuell eingegeben; keine Live-Angebotsabfrage, kein Scraping und keine automatische Prüfung, ob Händler wirklich dieselbe Variante anbieten.
- Herstellerübergreifende Ähnlichkeits- und Qualitätsbewertung existiert als Berechnungsgrundlage, wird aber noch nicht als verifizierte Produktbewertung in der UI ausgegeben.
- Lokaler Node-Prüflauf gegen den Core/UI-Quellstand: 22/22 Tests bestanden. GitHub Actions für den aktuellen PR-#21-Head endeten vor dem ersten Job-Schritt; vollständiger CI-/Static-Build-Nachweis fehlt.
- Draft PR [#16](https://github.com/mouzzlii/SCAN-PROFIT/pull/16) enthält eine separate Next.js-Quellfassung; noch nicht in den Standard-Produktionspfad integriert oder deployed.


### INSERAT-PROFI AI – Inseratsproduktion

**Repository:** [mouzzlii/INSERAT-PROFI-AI](https://github.com/mouzzlii/INSERAT-PROFI-AI)

**Bestätigtes Ziel**
Eigenständige App zur Erstellung und Verwaltung vieler Produktinserate; eigene Oberfläche, Datenhaltung und Versionierung. SCAN-PROFIT bleibt eigenständig.

**Dokumentierter Umfang und Grenzen**
- Next.js-PWA, Mehrfachimport von Fotos, IndexedDB, manuelle Produktgruppen, bis zu 100 Inseratsgruppen und 2.000 Fotos im lokalen Arbeitsbereich.
- Produktentwurf mit Titel, Kategorie, Marke, Modell, Zustand und Beschreibung.
- Preisrecherche über Vergleichssuchen und manuelle Preiseingabe; keine automatischen Verkaufspreise behaupten.
- Optionale serverseitige KI-Bildanalyse ist nur bei gesetztem serverseitigem API-Schlüssel aktiv; Fotoübertragung nur nach ausdrücklicher Bestätigung.
- Gruppierungsvorschläge anhand Dateinamen sind nicht gleichbedeutend mit vollautomatischer KI-Bilderkennung.
- CSV ist kein bestätigtes willhaben-Importformat. Automatisches willhaben-Veröffentlichen ist nicht implementiert.
- Lokale Browserdaten sind kein Cloud-Backup. Android-Praxistest und produktive KI-Kostenprüfung bleiben offen.

### CHRONOS – privates Fotoarchiv

**Repository:** [mouzzlii/CHRONOS](https://github.com/mouzzlii/CHRONOS). Nicht mit KRONOS 01 verwechseln.

**Dokumentierter Stand**
- Lokaler Fotoarchiv-Prototyp, Milestone 0.5. Desktop und Android arbeiten getrennt und lokal; keine Synchronisierung.
- Read-only-Scan, SHA-256-Duplikate, EXIF-/Metadaten, lokale Vorschaubilder, vorsichtige Ähnlichkeitskandidaten, Tages-Zeitleiste und heuristische Ereignisvorschläge. Originalfotos werden nicht verändert oder gelöscht.
- Lokale API nur für Loopback; keine Authentifizierung/TLS für Mehrbenutzerbetrieb.
- Desktop-Backup enthält Indexdaten und Vorschaubilder, keine Originalfotos. main verwendet weiterhin das unverschlüsselte Legacy-ZIP-Format.
- Draft PR [#62](https://github.com/mouzzlii/CHRONOS/pull/62), Head `1ec5080dfa1df482bc7f5a29a98f274b7a7373c6`: optionale AES-256-GCM-Backups, PBKDF2-HMAC-SHA256 mit 600.000 Iterationen, Restore-Pfad-Härtung und Fail-closed-Sperre an fünf Windows-Backup-/Restore-Einstiegspunkten.
- **Windows bleibt bewusst gesperrt:** geschützte DACL-Erstellung und Read-back-Verifikation fehlen. `0o600` ist unter Windows kein DACL-Nachweis. Die Sperre darf nicht entfernt werden, bevor temporäre Dateien, Verzeichnisse, Archive, Restore-Staging und extrahierte Dateien auf Windows/NTFS geschützt und verifiziert sind.
- GitHub Actions [Run #46038660054](https://github.com/mouzzlii/CHRONOS/actions/runs/46038660054) endete für alle Jobs ohne ausgeführte Steps; kein aktueller CI-Testnachweis. Ein isolierter lokaler Linux-Prüflauf auf den exakten Verschlüsselungsmodulen bestand: 6-MiB-Rundlauf, POSIX-Modus 0600, falsches Passwort, manipuliertes GCM-Tag mit Bereinigung, Mindestpasswortlänge und simuliertes Windows-Fail-closed-Gate. Kein vollständiger Repository- und kein Windows-Test.
- Draft PR [#63](https://github.com/mouzzlii/CHRONOS/pull/63) dokumentiert Release-/Update-Anforderungen; keine fertige Release-Pipeline und kein signierter Installer nachgewiesen.
- Echte Android-Geräte-, Windows-DACL-, Prozessabbruch-, Backup-/Restore- und Großbibliothekstests bleiben offen. Gesichtserkennung ist nicht enthalten und erfordert ausdrückliche Einwilligung sowie Datenschutz-/Rechtsprüfung.


### BOOK YOUR COOK – Buchungsplattform

**Repository:** [mouzzlii/book-your-cook](https://github.com/mouzzlii/book-your-cook)

**Abgrenzung:** Eigenständiges Buchungsprodukt; keine Laufzeitabhängigkeit zu KREISLAUF oder Menschheitsfamilie.

**Aktueller PR-Stand**
- Draft PR [#2](https://github.com/mouzzlii/book-your-cook/pull/2), Branch `security/stripe-refund-monotonic-state`, aktueller Head `3f1b71321e33de97cc2811a684f320b1a2bcca2f`.
- Enthält monotone kumulative Stripe-Refund-Verarbeitung, robuste PaymentIntent-/Payment-Zuordnung, WebCrypto-Signaturprüfung, additive Datenbankmigration und Compare-and-Set-Schutz gegen veraltete Admin-Updates.
- Stornierungsablauf speichert den Admin-Status zuerst per CAS und versucht erst danach, eine offene Stripe-Checkout-Session zu deaktivieren. Bezahlte und noch ungeklärte Sessions werden getrennt behandelt. Bei noch offenem Checkout-Cleanup bleiben Stornierung und Gast-/Admin-Hinweis sichtbar; die Oberfläche lädt den aktuellen Cloud-Stand erneut. Die Admin-Oberfläche unterscheidet jetzt wahrheitsgemäß zwischen E-Mail versendet, E-Mail fehlgeschlagen (manuelle Gastinformation nötig) und Versandstatus nicht bestätigt (manuell prüfen). Die Edge Function liefert dafür `emailSent` und `emailFailed` auch bei der partiell erfolgreichen 502-Antwort zurück.
- GitHub Actions Runs [46032097922](https://github.com/mouzzlii/book-your-cook/actions/runs/46032097922), [46032105885](https://github.com/mouzzlii/book-your-cook/actions/runs/46032105885), [46033037794](https://github.com/mouzzlii/book-your-cook/actions/runs/46033037794) und [46033046151](https://github.com/mouzzlii/book-your-cook/actions/runs/46033046151) endeten vor dem ersten Schritt (`steps=[]`); keine Tests wurden ausgeführt und kein Codefehler ist damit belegt. Workflow-Action-Pins sind auf unveränderliche Commit-SHAs umgestellt, aber wegen des Runner-Ausfalls noch nicht durch CI ausgeführt.
- Keine Live-Supabase-, Stripe- oder Resend-Aktion, keine Migration und keine Zahlung geändert. PR bleibt Draft und ungemergt.
- Offene Abnahme: echte Edge-Function-/Stripe-Webhook-Tests mit synthetischen Testfixtures, Checkout-Expiry-/Webhook-Race-E2E und fachliche/steuerliche Freigabe der Brutto-/Netto-Preislogik. Keine produktive Zahlungsreife behaupten.

### KI-ARBEITSPLATZ – zentrale Entwicklungs-/Koordinationshilfe

**Repository:** [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz), privat. Externe Council-Quellzugriffe auf dieses Repository bleiben ausgeschlossen.

- Aktueller main-Stand von `docs/MAINPROMPT.md`: **Version 2.2.5** (Read-back 28.11.2026). Diese Fassung bleibt maßgeblich, bis eine neue Fassung ausdrücklich freigegeben und integriert ist.
- Draft PR [#24](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/24), MAINPROMPT 3.0.2, Head `7eeb82498304e710353e1c053313939b1848b768`: nicht gemergt und nicht kanonisch; die PR-Beschreibung verweist noch auf 2.2.1 und muss vor einer späteren Abnahme aktualisiert werden.
- Draft PR [#21](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/21), Projekt-Metriken-Ledger, Head `8264324fce8e2564b2b1e3fb8ecb53217f6fa338`: lokaler Collector, Mapping-Beispiel und Validierung; nicht integriert.
- Draft PR [#28](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/28), W-PHONE-Ökosystemarchitektur, Head `6d0b9014f2b7c45e8616eb4c7cab2956face1943`: Architektur-/Dokumentationsstand, keine eigenständige Super-App und keine erzwungene gemeinsame Datenbank.
- Draft PR [#12](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/12), Offline-Council-Workbench, Head `e78185c6d23d94f4a892fd2044c2c795734f606f`: lokaler Mock-/Vertragstestplatz, ausdrücklich keine echten Provider-Aufrufe oder unabhängigen KI-Antworten.
- Keine Änderung an main, keine ungeprüfte Übernahme privater Projektinhalte in externe Modelle.


### Weitere Konzept- und Forschungsprojekte

Die folgenden Projekte bleiben eigenständige Konzept-/Forschungsstränge; vertrauliche technische Erfindungsdetails gehören nicht in dieses öffentliche Portfolio-Dokument.

- **W-PHONE:** übergeordnete Technologie-/Markenrichtung und W-Signatur für KREISLAUF, TRAKUNA, SCAN-PROFIT und CHRONOS; keine zusätzliche Parallel-App ohne eigenen Bedarf. Originales W-Symbol und originale Primärfarbe aus dem Logo-Repository unverändert verwenden. Metallisches Waldgrün, Gold, elektrisches Blitzblau und Kupfer sind ergänzende Material-/UI-Akzente.
- **KRONOS 01:** eigenständiges Projekt; nicht mit CHRONOS-Fotoarchiv verwechseln.
- **KREISLAUF ReFlex / VacMail:** Produkt- und Verpackungs-/Schutzkonzepte. Konzeptstand, Materialannahmen und offene Machbarkeit von nachgewiesenen Prototypen trennen.
- **VR-SCENT:** modularer Forschungs-/Produktstrang für VR oder Steuerungs-App; konkrete Speicherung und Umsetzung bleiben Prüfaufgaben.
- **KREISLAUF AIRLESS:** langfristiger Forschungsstrang; Kosten-Nutzen, Rollwiderstand und Lebensdauer vor Prototypenbau prüfen.
- **Implosionsmotor:** langfristiger Forschungsstrang; zunächst Theorie, technische Plausibilität und wirtschaftliche Bewertung.
- **Weitere Repositories:** Pakete, Pakete-neu, Paketescanner, ShopScannerNeu, Pakete-Scanner, book-your-cook, Lara_Quiz und logo-M-glichkeiten- bleiben als historische/zugeordnete Quellen erhalten; keine Ziele oder Änderungen ohne klare Zuordnung.


## 3. Gemeinsames Branding

Das Repository [logo-M-glichkeiten-](https://github.com/mouzzlii/logo-M-glichkeiten-) enthält die verbindlichen Originaldateien und Regeln:

- Originales W-Symbol und originale Primärfarbe unverändert übernehmen; die Logo-Dateien sind maßgeblich. Keine KI-Neugenerierung, Umfärbung, Verzerrung, Beschneidung oder geometrische Veränderung.
- W-PHONE ist die übergeordnete Technologie-/Markenrichtung. Metallisches Waldgrün, Gold, elektrisches Blitzblau und Kupfer sind ergänzende Material-/UI-Akzente; sie ersetzen nicht die originale Primärfarbe.
- KREISLAUF und TRAKUNA/SCAN-PROFIT behalten ihre freigegebenen Projektvarianten aus dem Logo-Repository.
- Weiße Variante nur für geeignete dunkle Kontraste; ausschließlich proportionale Skalierung und freigegebene Originaldateien verwenden.


## 4. KI-Council und externe Dienste

- Gewünschter Arbeitsablauf: ChatGPT koordiniert; Claude, Gemini und Grok können nur nach tatsächlicher Verfügbarkeit, Datenregion, Datenschutz, Sicherheit und Kosten eingesetzt werden. Llama bleibt auf öffentliche, synthetische oder anonymisierte Daten beschränkt, solange eine geeignete EU-Datenverarbeitung nicht nachgewiesen ist.
- **Legacy-main-Status:** Der alte direkte Provider-Relay-Code bleibt auf `main`, aber der GitHub-Actions-Job ist seit Commit `2e550e73134c12053318c462b0f70c0f53bba8ef` durch `false &&` hart deaktiviert. Issue-Kommentare können keine Provider-Aufrufe auslösen. Der alte Runtime-Relay hat noch keine eigene Runtime-Sperre.
- **Aktueller Kandidat:** Draft PR [#63](https://github.com/mouzzlii/Kreislauf/pull/63), Branch `integration/council-relay-mainline`, aktueller Head `81c65a1c92ae134a47fa2afb462112e9c086d92e`. Der Branch enthält den aktuellen mainline-Stand über Merge-Commit `06719bb`; Vergleich zu aktuellem `main`: 55 Commits voraus, 0 zurück. PR bleibt offen/Draft und ungemergt.
- PR #63 verwendet vier fest allowlistete Vercel-Aliase (GPT, Claude, Gemini, Grok), Modellidentitätsprüfung, Public-only-Quellprüfung, Secret-Redaktion, feste Quellpfad-Allowlist und vertrauenswürdigen Tagesbudget-Ledger. Die TRAKUNA-Quellzuordnung ist auf das öffentliche Repository `mouzzlii/Pakete-Scanner` korrigiert; historische/private Quellrepos sind ausgeschlossen.
- Strukturierte Tasks erzwingen maximal 420 Sekunden Laufzeit sowie UTF-8-`maxInputBytes` und `maxOutputBytes`; API-Aufrufe nutzen die verbleibende Zeit, übergroße Antworten werden nicht teilweise veröffentlicht. Erfolgreiche Gateway-Antworten werden anhand von `response.model` validiert und mit zurückgeliefertem Providerfeld, Response-ID und numerischen Tokenwerten protokolliert. Das Providerfeld ist kein unabhängiger Regionsnachweis.
- **CI-Nachweis:** GitHub Actions [Relay-CI #46231644742](https://github.com/mouzzlii/Kreislauf/actions/runs/46231644742) und [Projekt-Build #46231644747](https://github.com/mouzzlii/Kreislauf/actions/runs/46231644747) vollständig erfolgreich auf Code-Commit `aaa6fb6`; die danach folgenden Commits bis zum aktuellen PR-Head sind Dokumentationsänderungen. Die Tests enthalten Runtime-Gate-Reihenfolge, Task-Budgets und Antwortmetadaten-Audit.
- **Doppelte Live-Sperre im PR #63:** Workflow-Bedingung `false &&` und Runtime-Konstante `RELAY_LIVE_ENABLED = false`; der Runtime-Stop greift vor dem Lesen der GitHub-Eventdatei. Kein Provideraufruf, keine Live-Inferenz und keine Kosten. Diese Sperren nicht entfernen, solange das genehmigte Zusatzbudget 0 EUR beträgt.
- **Deduplication:** PR #58 (Workflow-Hard-Disable) und PR #60 (Council-Relay-Integration) wurden nach Übernahme ihrer Sicherheitsinhalte in main/PR #63 geschlossen. PR #62 bleibt Draft und enthält noch eine zusätzliche Runtime-Sperre für den alten main-Relay; diese Runtime-Sperre ist noch nicht auf `main`, wird aber im Kandidaten-Relay von PR #63 ebenfalls umgesetzt.
- Llama und Meta Muse sind nicht Teil des PR-#63-Kandidaten-Relays. Die am 27.11.2026 dokumentierte Vercel-Konfiguration enthielt fünf Aliase einschließlich Llama; das ist kein Nachweis einer aktuellen EU-Inferenzregion. ZDR/No-Training ist keine EU-Datenresidenz-Garantie. Llama bleibt gesperrt.
- **Task-Route ist eingeschränkt:** Strukturierte Task-Envelopes sind weiterhin nur für `KI-ARBEITSPLATZ` vorgesehen; dieses private Repository wird vom externen Council ausgeschlossen. TRAKUNA-PR #6 kann über die Task-Route derzeit nicht angefordert werden. Der freie Debattenpfad liest nur den Default-Branch; der aktuelle TRAKUNA-App-Quellbaum liegt noch im Draft-PR und erfordert für eine spätere Prüfung einen fest gepinnten öffentlichen Commit.
- **Kosten-/Credential-Status (letzter dokumentierter Read-back 27.11.2026):** Im Vercel-Projekt `collective-intelligence-council` war `AI_GATEWAY_API_KEY` als Sensitive-Variable für Preview/Development vorhanden, nicht Production. Kein Secret-Wert wurde ausgelesen oder geändert. Das Vercel-Projektbudget war 5 USD monatlich mit zuletzt 0 USD Verbrauch; Soft Cap, keine harte Kostenobergrenze. MAINPROMPT 2.2.2 setzt Zusatzbudget auf 0 EUR und Live-Council AUS.
- **Weitere offene Gates:** verifizierte Provider-/Endpoint-/Request-ID-Metadaten, serverseitig hartes monetäres Kostenlimit und echte Peer-Review-Runde nach unabhängigen Erstanalysen fehlen. Eine GPT-Synthese allein ist kein vollständiger Peer-Review-Durchlauf.
- Keine Claude-/Gemini-/Grok-/Llama-Antworten oder unabhängigen Reviews behaupten, solange keine echten Provideraufrufe verifiziert wurden. Keine Secrets oder persönlichen Zugangsdaten im Chat oder in GitHub ablegen.


## 5. Priorisierung und Arbeitsmodus

- TRAKUNA ist derzeit eine hohe Umsetzungspriorität; innerhalb von TRAKUNA gilt die projektspezifische Regel: genau ein priorisiertes Ticket gleichzeitig.
- KREISLAUF und Menschheitsfamilie fachlich verbunden, aber mit getrennten Daten- und Berechtigungsgrenzen.
- SCAN-PROFIT und INSERAT-PROFI AI bleiben eigenständige Produkte ohne gegenseitige Laufzeitabhängigkeit.
- KI-Arbeitsplatz soll langfristig zentrale Entwicklungs- und Koordinationshilfe werden; vorhandenes Windows-Cockpit, PWA-Prototyp und getrennte Council-Engine-Architektur gezielt weiterprüfen und integrieren, ohne eine parallele Agentenbasis aufzubauen.
- AIRLESS und Implosionsmotor als langfristige Hintergrundstränge mit geringem Ressourcenverbrauch verfolgen.
- Vor Umsetzung zuerst Bestand, bewährte Open-Source-/Kommerziellösungen, Lizenz, Sicherheit, Kosten und Android-Tauglichkeit prüfen.

## 6. Einheitliche Statussprache

- **Entschieden:** vom Nutzer ausdrücklich festgelegte Produktanforderung.
- **Geplant:** vorgesehener, aber noch nicht implementierter Arbeitsschritt.
- **Implementiert:** Code oder Dokumentation ist nachweislich im angegebenen Branch vorhanden.
- **Automatisiert geprüft:** konkrete Tests/CI-Läufe sind für den exakten Commit erfolgreich.
- **Extern geprüft:** realer Anbieter-, Geräte- oder Produktionsablauf wurde tatsächlich ausgeführt.
- **Produktionsbereit:** alle notwendigen Sicherheits-, Datenschutz-, Anbieter-, Betriebs- und Abnahme-Gates sind erfüllt.

Ein README-Eintrag, ein offener PR, ein erfolgreicher Build oder ein Preview-Link beweist allein keine externe Abnahme oder Produktionsreife.

## 7. Pflegeprozess

1. Chat-/Entscheidungshistorie und jüngste ausdrückliche Nutzerkorrekturen prüfen.
2. GitHub-Repository, main, Projektanweisungen, offene PRs/Issues und exakte CI-SHAs lesen.
3. Widersprüche markieren; Nutzerentscheidungen haben Vorrang vor alten Assistentenannahmen.
4. Nur bestätigte, passende Informationen in das jeweilige Projekt-README oder die kanonische Spezifikation übernehmen.
5. Vertrauliche Details ausschließlich in passende private Repositories; keine Erfindungsdetails in öffentliche Übersichten.
6. Änderungen klein, nachvollziehbar und branchbasiert vorbereiten.
7. Nach PR-Merge main erneut lesen und den exakten Commit verifizieren.
8. Wenn main aktuell ist, nichts ändern.


## 8. Historische Herkunft globaler Arbeitsregeln – nicht mehr operative Quelle

Die früheren Abschnitte zu Autonomie, Delegation, chatübergreifender Koordination, chirurgischer Arbeitsweise, Qualitätskontrolle, Realbetrieb-Simulation und Council-Nachweisen wurden in die alleinige globale Arbeitsverfassung **MAINPROMPT 2.0.8** im Repository `mouzzlii/KI-Arbeitsplatz` übertragen.

Die verbindlichen operativen Regeln stehen nun dort:
- Autonomie, „GO“/„Weiter“, Chat- und Projektabgleich: MAINPROMPT §§ 2–3 und 5.
- Council-Unabhängigkeit, Live-Inferenz und technische Nachweise: MAINPROMPT §§ 4.2–4.3.
- Chirurgische Eingriffe und Risikostufen: MAINPROMPT § 6.1.
- Mehrstufige Qualitätskontrolle und Realbetrieb-/Praxisteststandard: MAINPROMPT §§ 7.1–7.2.

Dieser Abschnitt hält nur die Herkunft der Nutzerentscheidungen fest. Er ist keine zweite operative Regelquelle. Projektbezogene Anforderungen, historische Nachweise und konkrete Statusdaten bleiben in dieser Portfolio-Baseline erhalten.

## 9. Projektfamilien-Council und Offline-Arbeitsplatz – projektspezifische Zielarchitektur

**Geltungsbereich:** Dieser Abschnitt dokumentiert die Council-Zielarchitektur für die Projektfamilie TRAKUNA, SCAN-PROFIT, CHRONOS und KREISLAUF. Globale Council-Arbeitsweise, Sicherheits-, Kosten- und Nachweisregeln stehen ausschließlich im MAINPROMPT 2.0.8.

### Gewünschte Rollen und Zusammenarbeit
- **ChatGPT:** Koordination, Aufgabenzerlegung, Projekt-/Abhängigkeitsmanagement, Synthese und Qualitätskontrolle.
- **Claude:** unabhängige Analyse, alternative Lösungswege und kritische Gegenprüfung, sobald eine echte autorisierte Verbindung besteht.
- **Meta/Muse oder echtes Meta-Llama:** zusätzliche unabhängige Lösungsentwicklung und Red-Team-Prüfung. Meta Muse und Llama sind unterschiedliche Providerwege und dürfen nicht gleichgesetzt werden.
- **Python-KI:** Programmierung, Codeanalyse, Datenanalyse und Tests, sofern eine eigenständige KI-Integration tatsächlich vorhanden ist. Eine lokale Python-Laufzeit allein ist keine eigenständige KI.
- **Lokaler PC / Offline-Node:** lokale Builds, Tests, Backups, Dokumentation und Offline-Arbeit, sobald der Rechner tatsächlich erreichbar und autorisiert ist. Der PC ist Infrastruktur, kein KI-Mitglied.

Der Nutzer wünscht, dass Council-Mitglieder einander Fragen und Aufgaben stellen, Annahmen kritisch prüfen und die bestbelegte Lösung gemeinsam herausarbeiten. Die allgemeine Methode und der Nachweis tatsächlicher Beteiligung sind im MAINPROMPT geregelt.

### Technische Projektunterlagen
- [Technischer Relay und Provider-Konfiguration](../AI_TEAM_SETUP.md)
- [Council-Governance und Projektgrenzen](../AI_TEAM_SETUP.md)
- [Live- und Integrationsstatus](COUNCIL_LIVE_STATUS.md)

`COUNCIL_LIVE_STATUS.md` dokumentiert pro Instanz/Verbindung Anbieter bzw. lokale Komponente, Verbindungsart, letzten erfolgreichen Verbindungstest, Berechtigungsumfang, Kostenstatus, letzten real gesendeten Auftrag, Antwortnachweis, Teststatus und offene Blocker. Keine Secrets oder Tokens eintragen. Veraltete Angaben als historisch kennzeichnen.

### Statusgrenze
Eine gewünschte Architektur, ein vorbereiteter Relay, ein Modell-Alias oder eine vorhandene API-Konfiguration beweist keine aktive Modell-Inferenz. Für Live-Status gelten ausschließlich die Nachweiskriterien des MAINPROMPT 2.0.8 § 4.3.

## 10. TRAKUNA-Pilot – projektbezogene Realbetrieb-Simulation

Für den TRAKUNA-Paketshop-Pilot gelten zusätzlich zu MAINPROMPT 2.0.8 und den TRAKUNA-Projektspezifikationen:
- Paketshop-Mitarbeiter sollen den vorgesehenen Arbeitsablauf möglichst realitätsnah testen können.
- Bis zur gesonderten Freigabe bleiben echte Carrier-Buchungen, Labelkäufe, verbindliche Auftragsübermittlungen und kostenpflichtige Schritte technisch gesperrt.
- Jeder simulierte Buchungsschritt muss sichtbar als Simulation erscheinen und protokollieren, welche Aktion vorbereitet worden wäre.
- Scanner-, Kamera-, Druck- und Portal-/Carrier-Tests sind getrennte Testbereiche. Ein erfolgreiches APK-Build oder ein Emulatorlauf ist kein physischer Geräte-/Druckernachweis.
- Vor Weitergabe einer APK: exakten Quell-Commit mit erfolgreichem Build verknüpfen, Instrumentierungsergebnis abwarten, Artefakt-Hash notieren, Installations-/Deinstallationsrisiken prüfen und eine verständliche Mitarbeiteranleitung bereitstellen.
- Kein Mitarbeiter soll echte Kundendaten, echte Buchungen oder produktive Zugangsdaten für einen nicht freigegebenen Test verwenden. Testdaten und organisatorische Zustimmung des Paketshops müssen vor Ort geklärt sein.

Diese Punkte sind TRAKUNA-spezifische Pilotanforderungen, keine zweite globale Testmethodik. Die allgemeine Testmethodik und die Hard-Gate-Regeln stehen im MAINPROMPT 2.0.8 § 7.2.

## KI-ARBEITSPLATZ – Arbeitsnachtrag 27.11.2026 (Fortsetzung PR #12)

- PR [#12](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/12) bleibt Draft/offen und ungemergt. Aktueller Head: `de658fdf0b59c18855de850051515c6f77ad65e2`; 46 Commits, 10 geänderte Dateien.
- Neue Datenminimierungsverbesserung auf `feat/offline-council-workbench`: Mock-Ergebnisse enthalten keine Prompt-Auszüge mehr. Die Rollenbefunde sind feste generische Fixtures und ausdrücklich keine inhaltliche Analyse des eingegebenen Auftrags. Der Ergebnisvalidator lehnt ein zusätzlich eingefügtes Feld `reviewedExcerpt` ab. Regressionstest, README, Testplan und Council-Integrationsgrenze wurden angepasst.
- Die exakt von GitHub abgerufene aktuelle Engine-Quelle wurde in einer isolierten V8-Laufzeit geprüft: **22/22 gezielte Engine-/Quellprüfungen bestanden**, einschließlich Datenminimierung, Ablehnung eingefügter Prompt-Auszüge, Manipulationsfällen, Nullkosten, fehlender externer Modellaufrufe, UI-Netzwerkfreiheit, CSP und Service-Worker-Modulaufnahme. Dies ist kein vollständiger `node --test`-Repositorylauf und kein Browser-/Android-Test.
- Neuester Actions-Lauf #17 für exakt den aktuellen PR-Head (`45942217910`) endete weiterhin vor dem ersten Schritt: `runner_id=0`, kein Runnername, `steps=[]`, keine Testlogs. Der CI-Status ist daher **nicht ausgeführt / Infrastrukturblocker**, nicht Code-Testfehler oder bestandener CI-Lauf.
- Keine weiteren Workflow-Retries oder Vercel-Deployments auslösen, solange der Runner-/Buildlimit-Blocker unverändert besteht. PR bleibt Draft; kein Merge, keine öffentliche Freigabe. Browser-/Android-Abnahme und echter Council-Live-Aufruf bleiben offen.


### KI-ARBEITSPLATZ – Statuskorrektur nach Dokumentations-Readback (27.11.2026)
- Nach den abschließenden Testplan-/Integrationsdokumentations-Commits ist der aktuelle PR-#12-Head **`1e777f4a17cec698955ce6be431a564b7ae820ca`** (48 Commits, 10 geänderte Dateien). Dieser Wert ersetzt den vorherigen Head `de658fdf0b59c18855de850051515c6f77ad65e2` aus dem unmittelbar vorangegangenen Nachtrag.
- Die aktuelle Engine-Quellfassung `b8cbe31140841d473933fa998a5ba394f801409c` besteht 22/22 gezielte isolierte Prüfungen; `app.js` und `sw.js` sind zusätzlich syntaktisch geparst. Die abschließende Dokumentation wurde im PR aktualisiert und per Readback bestätigt.
- Neuester bislang zurückgegebener Actions-Lauf #20 (`45964517995`) betrifft einen älteren Zwischen-Head und scheiterte wieder vor dem ersten Schritt (`runner_id=0`, `steps=[]`). Für den endgültigen PR-Head wurde noch kein ausgeführter Testlauf nachgewiesen. Daher bleibt der vollständige CI-Lauf offen.


### KI-ARBEITSPLATZ – Nachprüfung Actions #21 und PR-Status (27.11.2026)
- PR #12 wurde per GitHub-Readback bestätigt: offen, Draft, ungemergt; Head `1e777f4a17cec698955ce6be431a564b7ae820ca`, 48 Commits, 10 geänderte Dateien.
- Neuer Actions-Lauf #21 (`45964746728`) für diesen dokumentierten Head endete mit `failure`. Der Job `140390646224` lieferte `steps=[]`, keine Logs und damit keinen ausgeführten Testschritt. Das ist weiterhin ein Jobstart-/Runner-Infrastrukturblocker; kein Code-Testfehler und kein bestandener CI-Lauf.
- Der kombinierte Commit-Status meldet den Vercel-Check aktuell als `success`. Das belegt nur den Statuscheck, nicht die Browser-/Android-Abnahme. Die bekannte Preview bleibt SSO-geschützt; kein neuer Gerätetest ist nachgewiesen.
- PR-Beschreibung wurde bereinigt und auf diese Prüfgrenzen aktualisiert. Keine neuen Deployments, keine Workflow-Retries, kein Merge und keine Live-Modellaufrufe ausgelöst.


### KI-ARBEITSPLATZ – PWA-Quellreview und Laufzeit-Testzugang (27.11.2026)
- Die aktuelle PWA-Implementierung auf PR-Branch `feat/offline-council-workbench` wurde read-only erneut geprüft: `app.js`, `sw.js`, `council-engine.mjs`, `council-ui.mjs`, Testplan und Regressionstests. Kein zusätzlicher Codeeingriff wurde vorgenommen, da in diesem Review kein ausreichend belegter Fehler für einen chirurgischen Fix festgestellt wurde.
- Service Worker: Cache ist per Registrierungsscope isoliert, löscht nur ältere Versionen desselben App-Pfads, cached ausschließlich explizit gelistete Shell-Dateien und fällt bei Offline-Navigation auf `index.html` zurück. IndexedDB-Daten und Council-Aufträge/-Ergebnisse werden nicht in den App-Shell-Cache aufgenommen.
- Datenimport: Schema-/Größen-/Anzahl-/ID-/Projektverweis-Prüfungen und eine gemeinsame IndexedDB-Transaktion sind im Quelltext vorhanden. Dies bleibt ein Quellcodebefund; ohne echten Browser wurde kein Transaktions-Rollback provoziert.
- Der bekannte Vercel-Preview-Deployment-Datensatz wurde erneut read-only geprüft: Status `READY`, Deployment `dpl_92NQ16RkMQnZpGAMTjBvZ4uEMJyz`, Quellcommit `8e6303e6b6248adcb133698e8f76b4559faaab61`. Es ist ein älterer Runtime-Commit, dessen Code zuvor als identisch zu den nachfolgenden Runtime-Dateien eingeordnet wurde; Dokumentations-/Teständerungen sind nicht Teil dieses Deployments. Das Deployment ist nicht als Android-abgenommen zu kennzeichnen.
- Ein tatsächlicher Browser-Smoke-Test war in dieser Sitzung nicht möglich: Der Browser-Connector meldete, dass kein ursprünglicher Browser-Kontext vorliegt. Der SSO-Schutz wurde nicht umgangen und kein öffentlich teilbarer Zugriff erzeugt. Nächster Testweg bleibt ein autorisierter Browser-Kontext oder ein separat freigegebener Gerätezugang.
- PR #12 bleibt Draft/offen/ungemergt; Actions #21 bleibt ein Runnerstart-Blocker (`steps=[]`). Kein Code-, Deployment-, Kosten- oder Berechtigungswechsel wurde vorgenommen.


### KI-ARBEITSPLATZ – Multi-Provider-Council ausdrücklich beschlossen (27.11.2026)
- Nutzer hat der langfristigen Unterstützung mehrerer echter KI-Anbieter parallel zugestimmt: Claude, Gemini, ChatGPT/OpenAI, Grok, Llama (erst nach gesonderter EU-Datenschutzprüfung) und geeignete weitere Anbieter.
- Zielablauf: getrennte unabhängige Erstanalysen, danach kontrolliertes Peer Review, anschließend transparente Synthese durch ChatGPT mit Konsens, Widersprüchen, Unsicherheiten und Minderheitspositionen.
- Architekturentscheidung in `mouzzlii/KI-Arbeitsplatz/docs/COUNCIL-INTEGRATION-BOUNDARY.md` auf `main` ergänzt. Bevorzugt werden provider-neutrale Adapter hinter serverseitiger Orchestrierung; Vercel AI Gateway ist eine mögliche gemeinsame Transport-/Abrechnungsschicht, nicht automatisch ein Beleg für unabhängige Anbieterantworten.
- Unabhängige Council-Sitze benötigen explizite Provider-Allowlist und verifizierte Provider-/Modellmetadaten; Cross-Provider-Fallback ist in der unabhängigen Erstphase ausgeschaltet, damit ein Ersatzmodell nicht falsch etikettiert wird.
- **Keine Live-Aufrufe oder Kosten freigegeben:** Standard bleibt 0 EUR, Live-Modus aus. Zustimmung betrifft die Zielarchitektur. Keine API-Schlüssel, BYOK, Guthaben oder kostenpflichtigen Aufrufe angelegt/verwendet. Kostenprüfung muss vorab hart in der Anwendung greifen; Gateway-Budgets allein reichen nicht, da sie Soft Caps sein können.
- Llama bleibt deaktiviert, bis EU-Datenverarbeitung, Retention/Training und konkrete Endpoint-Route nachgewiesen und freigegeben sind. Geheimnisse bleiben serverseitig.
- Status: Architekturentscheidung dokumentiert, noch nicht implementiert. Bestehender PWA-Council bleibt lokaler Mock; keine echten unabhängigen Modellaufrufe nachgewiesen.


### KI-ARBEITSPLATZ – read-only Audit vorhandener AI-Gateway-Council-Aliase (27.11.2026)
- Das Vercel-Team `Kreislauf` hat fünf aktive AI-Gateway-Virtual-Model-Aliase: `vmc/council-claude` → `anthropic/claude-sonnet-4.6`; `vmc/council-gemini` → `google/gemini-3-flash`; `vmc/council-gpt` → `openai/gpt-5`; `vmc/council-grok` → `spacexai/grok-4.7`; `vmc/council-llama` → `meta/llama-4-maverick`.
- Diese Aliase sind vorhandene Konfigurationen, **kein Nachweis eines Modellaufrufs**. AI-Gateway-Nutzungsabfrage für die letzten 30 Tage auf Team-Ebene lieferte keine Usage-Zeilen. Damit ist für diesen Zeitraum kein Team-Traffic über diese Abfrage sichtbar; das beweist keine generelle Nichtexistenz anderer Direkt-API-Nutzung.
- Alle fünf Aliase enthalten `zeroDataRetention=true` und `disallowPromptTraining=true`. Claude ist zusätzlich explizit auf Bedrock und Vertex Anthropic beschränkt und auf EU-Inferenzzone eingestellt. Die übrigen Aliase haben in ihrer gelesenen Konfiguration keine explizite EU-Inferenzregion und keine explizite Provider-Allowlist; aktuelle Endpoint-Metadaten müssen daher vor Nutzung je Route erneut geprüft werden.
- GPT-5 hat im aktuellen Gateway-Katalog Azure- und OpenAI-Endpunkte mit ZDR/no-training-Metadaten. Gemini 3 Flash weist einen Vertex-Endpunkt mit ZDR/no-training aus; der direkte Google-Endpunkt weist in den abgefragten Metadaten kein ZDR aus. Die gesetzte Virtual-Model-ZDR-Policy muss vor Nutzung mit tatsächlichen Routing-Logs verifiziert werden.
- Grok 4.7 weist in den abgefragten Endpoints Bedrock-, Vertex- und xAI-Routen mit ZDR/no-training-Metadaten auf; die abgefragten Daten belegen jedoch keine EU-Inferenzroute. Llama 4 Maverick zeigt nur einen Bedrock-Endpunkt ohne bestätigte EU-Inferenzregion. Llama bleibt daher für nichtöffentliche Daten gesperrt.
- Eine gelesene aktive Projektbudget-Konfiguration über 5 USD/Monat betrifft Projekt-ID `prj_cNDChcd0UaknDqECxOemW6lu2A3u`; sie wurde nicht als Budget des Projekts `ki-arbeitsplatz-test` identifiziert. Für das Team wurden keine Team-Defaults angezeigt. Keine Budgetänderung vorgenommen. Vercel Gateway-Budgets bleiben Soft Caps und ersetzen kein hartes App-seitiges Kostenlimit.
- Kein API-Key erstellt, keine Secrets gelesen oder ausgegeben, keine Virtual-Model-Konfiguration geändert, keine Credits gekauft und keine Inferenz ausgelöst.

### KI-ARBEITSPLATZ – serverseitige Council-Orchestrierungsgrundlage (27.11.2026)

- Auf dem bestehenden Draft-PR [#12](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/12), Branch `feat/offline-council-workbench`, wurde zusätzlich zur lokalen PWA-Mock-Workbench ein separates serverseitiges Orchestrierungsmodul ergänzt. Aktueller PR-Head nach Readback: `1da45ad6229e08dbffa60ffd372a5dfdf65d837d`; PR bleibt offen, Draft und ungemergt.
- Neue Dateien: `server/council/policy.mjs`, `server/council/orchestrator.mjs`, `server/council/README.md`, `server/tests/council-orchestrator.test.mjs`. Die Workflowdatei `.github/workflows/pwa-council-tests.yml` wurde um `server/**`, Syntaxchecks und die neue Testdatei erweitert.
- Orchestratorablauf: parallele unabhängige Erstanalysen mit demselben freigegebenen Kernauftrag; Peer Reviews starten erst nach Ende der Erstphase und erhalten nur Antworten anderer Sitze. Provider-/Modell-/Endpoint-/Request-Identität wird validiert; Cross-Provider-Fallback ist nicht enthalten.
- Kosten- und Sicherheitsgrenzen: Standardpolicy bleibt Live AUS, 0 EUR und leere Provider-Allowlist. Vor Dispatch sind auftragsgebundene ausdrückliche Nutzerfreigabe, verifizierte Preisdaten, Provider-/Datenklassen-Allowlist und eine injizierte atomare Budgetreservierung zwingend. Ohne Reservierer/bei Ablehnung kein Provideraufruf. Eine persistente Budgetdatenbank/Reservierungsimplementierung ist noch nicht angeschlossen; der Server muss sie vor Live-Nutzung bereitstellen.
- 17/17 neue serverseitige Regressionstests wurden lokal mit Node.js und ausschließlich synthetischen Fake-Adaptern bestanden. Diese Tests belegen keine echten Provideraufrufe, keine EU-Routen, keine Kostenabrechnung und keine Produktivfähigkeit.
- Für den aktuellen PR-Head wurde bei der GitHub-Abfrage kein zugehöriger Actions-Lauf zurückgegeben. Der zuvor dokumentierte Runnerstart-Blocker bleibt offen; daher kein aktueller CI-Nachweis. Browser-/Android-Abnahme bleibt ebenfalls offen; die Preview ist SSO-geschützt.
- Noch nicht umgesetzt: HTTP/API-Route, Authentifizierung/CSRF-/Origin-Schutz, persistente atomare Budgetreservierung, Provideradapter, Live-Preiskatalog, verifizierte Endpoint-/EU-Routen, Audit-Persistenz, ChatGPT-Synthese, Deployment und echte Modellaufrufe. Keine API-Schlüssel, Kosten, Gateway-Konfigurationsänderungen oder Live-Aufrufe ausgelöst.



### KI-ARBEITSPLATZ – Fortschreibung HTTP-Sicherheitsgrenze (27.11.2026)
- Draft-PR #12, Branch `feat/offline-council-workbench`, Head nach Readback: `71ac75286df721ee6577e93834c4a671798cbf95`; weiterhin offen, Draft und ungemergt.
- Ergänzt wurden `server/council/http-handler.mjs` und `server/tests/council-http-handler.test.mjs`. Der framework-neutrale Handler prüft POST, exakte Origin-Allowlist, JSON-Content-Type, Authentifizierung, CSRF, begrenzte UTF-8-/JSON-Eingabe, striktes Request-Schema, Rate-Limit, serverseitige einmalige Freigabeauflösung und Audit-Fail-Closed. Sicherheitsdienste sind nur injizierte Verträge; es gibt noch keine konkrete Serverroute oder echte Dienstanbindung.
- Neue HTTP-Grenztests: 8/8 lokal mit Node.js bestanden; Syntaxprüfung der beiden neuen Dateien ebenfalls bestanden. Die Tests verwenden Fake-Sicherheitsdienste und Fake-Orchestrator; sie beweisen keine reale Authentifizierung, CSRF-Absicherung, persistente Freigabe/Audit, Live-Budgetreservierung oder Providerverbindung.
- Workflow `.github/workflows/pwa-council-tests.yml` enthält jetzt Syntaxchecks sowie PWA-, Orchestrator- und HTTP-Regressionstests. Für den aktuellen Head wurde bei der GitHub-Abfrage noch kein Actions-Lauf zurückgegeben; daher kein aktueller CI-Nachweis.
- Server-README, Root-README und PR-Beschreibung wurden um den tatsächlichen Implementierungsstand und die offenen Grenzen ergänzt. PR bleibt Draft. Kein Merge, kein Deployment, keine echten Modellaufrufe, keine API-Schlüssel und keine Kosten.


### KI-ARBEITSPLATZ – Einmalfreigabe-Replay-Test ergänzt (27.11.2026)
- Draft-PR #12 Head nach Readback: `4d196cc8488c03f94075f77d8c0431401efa44ea`; offen, Draft, ungemergt.
- HTTP-Grenztests erweitert: Wiederverwendung derselben Einmal-Freigabe muss beim zweiten Versuch abgewiesen werden, ohne einen zweiten Orchestratorlauf auszulösen. Ergebnis: 9/9 lokale HTTP-Tests bestanden.
- README, PR-Beschreibung und Serverdokumentation aktualisiert. Weiterhin keine echte Auth-/CSRF-/Freigabe-/Audit-/Budgetdienst-Anbindung, keine Provideradapter, kein CI-Nachweis für den aktuellen Head, kein Deployment und keine Live-Aufrufe.


### KI-ARBEITSPLATZ – abschließender Readback dieses Arbeitszyklus (27.11.2026)
- Aktueller PR-#12-Head nach Readback: `5bea4e603805113d3267248e31b412d0d778e9f4`; PR offen, Draft, ungemergt.
- Server-README bestätigt 9/9 lokal bestandene HTTP-Grenztests inklusive Einmalfreigabe-Replay-Sperre. Lokaler Node-Lauf erneut: 9/9 bestanden; Syntaxprüfung der neuen Handler- und Testdateien bestanden.
- GitHub-Check-Runs für diesen Head: 0. Vorherige Actions-Läufe scheiterten vor Job-Schritten; daher keine CI-Bestätigung. Der Vercel-Status für den aktuellen Stand meldet Free-Tier-Deployment-Limit (mehr als 100 Deployments/Tag); kein Deployment erfolgt.
- Keine echte Provideranfrage, kein Schlüssel, keine Kosten, keine produktive Auth-/CSRF-/Freigabe-/Audit-/Budgetdienst-Anbindung. Keine Browser- oder Android-Abnahme.


### KI-Council – Kosten-Gate des bestehenden Relay-PR #38 (27.11.2026)

- Der aktuelle Relay-Branch `feature/portfolio-council-routing` ruft OpenAI, Anthropic und optional Meta/Llama direkt auf. Die fünf vorhandenen Vercel-AI-Gateway-Virtual-Model-Aliase werden von diesem Relay nicht verwendet; Gemini und Grok sind darin keine auswählbaren Council-Sitze.
- `AI_TEAM_BUDGET_CONFIRMED` ist nur ein boolescher manueller Schalter. Der Relay besitzt keine numerische, programmatische Kostenobergrenze pro Debatte und keine verifizierte Preis-Vorprüfung. Tageslimit und Tokenlimit begrenzen die Nutzung, sind aber kein Geldlimit.
- Das vorhandene Vercel-Projektbudget von 5 USD/Monat gilt nicht für direkte OpenAI-/Anthropic-/Meta-/Llama-Aufrufe des GitHub-Relays. Vercel Gateway-Budgets sind außerdem kein Ersatz für ein hartes anwendungsseitiges Limit, da ein bereits gestarteter Request die Grenze überschreiten kann.
- **Verbindliche Sperre:** `AI_TEAM_BUDGET_CONFIRMED` nicht auf `true` setzen und keine Live-Aufrufe aktivieren, solange verifizierte Providerpreise, numerische Worst-Case-Kostenschätzung, auftragsgebundene Freigabe und atomare Budgetreservierung mit Fail-Closed-Verhalten fehlen.
- Die vorhandene Council-Grundlage in `mouzzlii/KI-Arbeitsplatz/server/council/policy.mjs` ist der bevorzugte Ausgangspunkt: Live standardmäßig aus, 0 EUR, verifizierte Preisdaten, explizite Freigabe und verpflichtender atomarer Budgetreservierer. Sie besitzt noch keine produktiv angeschlossene Budgetdatenbank oder Provideradapter.
- Das separate Vercel-Testprojekt `ki-arbeitsplatz-test` hat bei einer Metadatenabfrage keine Environment-Variablen zurückgegeben; dort ist derzeit kein `AI_GATEWAY_API_KEY` konfiguriert. Die vorhandene Gateway-Key-Variable liegt nur im anderen Projekt `collective-intelligence-council` für Preview/Development und wird nicht automatisch an GitHub Actions oder das PWA-Testprojekt übertragen.
- Stand dieser Prüfung: keine Provider-Aufrufe, keine Secret-Werte gelesen, keine Kosten, keine Änderungen an Produktionssystemen.


### BOOK YOUR COOK – Geschäftsmodell und aktueller Arbeitsstand (27.11.2026)

**Repository:** [mouzzlii/book-your-cook](https://github.com/mouzzlii/book-your-cook)

**Bestätigte Angebotsstruktur**
- Drei kombinierbare, separat kalkulierte Varianten: **Komplett**, **nur Koch** und **nur Foodtruck**.
- Komplett ist die bevorzugte Hauptvariante für den Start.
- Nur Koch bleibt bis zur rechtlichen Klärung der konkreten gewerbe-, lebensmittel-, arbeits- und haftungsrechtlichen Voraussetzungen gesperrt.
- Nur Foodtruck wird anfangs über Miete oder Kooperation mit einem bestehenden Betreiber abgebildet; ein eigener Foodtruck wird erst nach nachgewiesener Auslastung und Wirtschaftlichkeit erwogen.
- Operative Personalbaseline: Kernteam plus flexible Aushilfen. Die frühere Personalmodell-Frage 4 ist erledigt.
- Zielgruppen/Einsatzfelder: Privatkunden, Firmenkunden, Events, Foodtruck-Einsätze und Institutionen. Mobiler, auftragsbezogener Start mit stufenweisem Wachstum.

**Kalkulationsstandard**
- Jede Variante und Zielgruppe erhält eine getrennte Vollkosten- und Deckungsbeitragsrechnung.
- Wareneinsatz, Personal inklusive Vor-/Nachbereitung und Lohnnebenkosten, Miete/Kooperation, Fahrt/Logistik, Stand-/Energiekosten, Verbrauchsmaterial, Versicherungen, Zahlungsgebühren, Fixkosten, Ausfallrisiko, Steuern/SVS und Unternehmerlohn berücksichtigen.
- Unbelegte Beträge bleiben klar markierte Planungsannahmen. Keine Steuer- oder Rechtswerte raten.

**Rechtliche Sperrpunkte**
- Österreichische Gewerbe-/Gastgewerbe-/Catering-Abgrenzung, Lebensmittelhygiene/HACCP, Allergeninformation, Rückverfolgbarkeit, Betriebs-/Standort- und Veranstaltungsanforderungen, Arbeitsrecht, Haftung/Versicherung, Steuern/SVS und Vertrags-/Stornobedingungen sind vor dem jeweiligen Betriebsstart zu prüfen.
- Dies ist eine Prüfliste, keine Rechtsberatung und kein Nachweis vorhandener Genehmigungen.

**Technikstatus**
- PR [#2](https://github.com/mouzzlii/book-your-cook/pull/2) bleibt Draft/offen/ungemergt; Head zum Prüfzeitpunkt: 837cfa701fec274c9e1fe2e458c4ff8864dda74c.
- Stripe-Refund-Härtung umfasst kumulative monotone Refund-Beträge, WebCrypto-Signaturprüfung, PaymentIntent-Zuordnungs-Fallback und additive Migration.
- Actions-Läufe scheiterten vor Runnerstart (runner_id=0, steps=[]); kein CI-Testlauf für diesen Head belegt. Keine reale Datenbankmigration und kein Stripe-E2E-Test ausgeführt.
- Neue verbindliche Detailbaseline wurde unter mouzzlii/book-your-cook/docs/PROJECT-BASELINE.md auf main angelegt (Commit 63085568dc6224b7cd9cd5ae103656ca546f5448).


### BOOK YOUR COOK – rechtliche Vorprüfung Österreich (27.11.2026)
- Die erste Recherche offizieller WKO-/Bundesquellen zeigt: „Selbständiger Koch/Mietkoch“ ist in Wien als freies Gewerbe beschrieben, aber nur eng begrenzt – Speisenzubereitung für nicht gastgewerbliche Auftraggeber mit deren Einrichtung und Zutaten; keine gastgewerberechtliche Verabreichung/Verkauf warmer oder angerichteter kalter Speisen; Mehrzahl von Auftraggebern; keine Tätigkeit als Subunternehmer eines Gastgewerbetreibenden; bei regelmäßiger Tätigkeit in denselben Haushalten kann ein Dienstverhältnis vorliegen. Die tatsächliche Durchführung zählt, nicht nur der Vertragstext. Daher bleibt „nur Koch“ bis zur schriftlichen Einzelfallklärung nicht buchbar, ist aber nicht pauschal ausgeschlossen.
- Für Foodtrucks ist die passende Gewerbeberechtigung erforderlich, meist Gastgewerbe. Je nach Angebot kann ein einfaches Imbissmodell mit maximal acht Verabreichungsplätzen unter das freie Gastgewerbe fallen; andere Betriebsformen können reglementiert sein. Fahrzeugmiete überträgt keine Gewerbeberechtigung. Startmodell deshalb Kooperation mit einem befugten Betreiber; Rollen für Verkauf, Lebensmittelunternehmer, Kasse, Personal, Hygiene, Standplatz, Haftung und Versicherung vertraglich klarstellen.
- Standort-/Betriebsstätten-, Betriebsanlagen-, StVO-, Markt-/Veranstaltungs- und Fahrzeuganforderungen sind je Standort/Nutzung zu prüfen. Lebensmittelhygiene gilt auch im Truck.
- Detailquellen und Abgrenzungen stehen in mouzzlii/book-your-cook/docs/PROJECT-BASELINE.md (Readback-Commit cb7c12fbb7ab71e6318eb5e17f0f85fb2017e1dc). Keine behördliche Einzelfallfreigabe oder Betriebsaufnahme belegt.


### JOBPLATTFORM AT – eigenständiges Jobplattform-Projekt (27.11.2026)

**Repository:** [mouzzlii/jobplattform-at](https://github.com/mouzzlii/jobplattform-at)

- Das Repository ist vorhanden und privat; der tatsächliche Quellumfang wurde bislang nur teilweise inventarisiert.
- Aktueller Readback: Das README bezeichnet das Projekt als „Android-Debug-APK build pipeline“ und verweist auf `INSTALLATION-ANDROID.md`; genau diese Datei ist auf `main` nicht abrufbar (404). `package.json` ist ebenfalls nicht abrufbar (404). Damit sind weder eine vollständige App-Struktur noch ein reproduzierbarer APK-Build oder ein APK-Artefakt nachgewiesen; das README allein ist kein Implementierungsnachweis.
- Keine funktionsfähige Plattform, Android-App, Datenbankanbindung oder produktive Bereitstellung behaupten, solange diese Artefakte nicht im aktuellen Repository-Stand verifiziert sind.
- Nächster sinnvoller Schritt: vollständiges Repository-Inventar, Architektur-/Sicherheitsprüfung und klare Abgrenzung zwischen vorhandenem Code, Konzept und noch fehlender Implementierung. Keine Neuentwicklung parallel zu einem eventuell vorhandenen, noch nicht geprüften Quellstand beginnen.


### KI-ARBEITSPLATZ – zusätzliche HTTP-/Audit-Härtung (27.11.2026)
- Draft-PR #12 auf mouzzlii/KI-Arbeitsplatz, Branch feat/offline-council-workbench, Head nach Readback: f3e3eb5becdf7d0d5f4c482bcc4270c6fad7e8c3; offen, Draft, ungemergt.
- Council-Request-Validierung beschränkt Task-/Projektkennungen auf audit-log-sicheres ASCII-Format und lehnt Steuerzeichen ab.
- HTTP-Handler akzeptiert in seiner Konfiguration ausschließlich kanonische HTTPS-Origins; authentifizierte Subject-IDs werden gegen Log-Injection begrenzt.
- Vor Audit/Antwort werden Orchestrator-Ergebnisse auf erlaubte Statuswerte, sichere Run-ID und begrenzte Array-Strukturen validiert. Ungültige Rückgaben werden nicht an Clients serialisiert.
- Testquellstand: 18 Orchestrator- und 12 HTTP-Fälle. Historisch vor den neuesten Ergänzungen 17/17 bzw. 9/9 lokal bestanden; die neuen Härtungsfälle sind noch nicht ausgeführt. GitHub Actions hat für den aktuellen Head keinen Lauf geliefert.
- Server-Council-README, Root-README, PR-Beschreibung und Council-Integrationsgrenze aktualisiert. Keine echte Auth-/CSRF-/Audit-/Budgetanbindung, keine Provideradapter, keine echten Modellaufrufe, kein Deployment, keine Kosten. PR bleibt Draft.


### KI-ARBEITSPLATZ – strikte verschachtelte API-Antwortprüfung (27.11.2026)
- Draft-PR #12 Head: 941198b4474c32bfe6ed40c0b3525889770d3a1f; offen, Draft, ungemergt.
- HTTP-Handler validiert nun das vollständige Antwortschema, Provider-/Review-Einträge, Identitätsmetadaten, Fehlercodes, Preflight und Synthesestatus. Unbekannte verschachtelte Felder werden vor der Clientantwort abgewiesen; zusätzlicher Test deckt versehentliche Schlüssel-/Metadatenweitergabe ab.
- Testquellstand: 18 Orchestrator- und 13 HTTP-Fälle. Historisch 17/17 bzw. 9/9 vor den jüngsten Ergänzungen lokal bestanden; neue Härtungsfälle nicht ausgeführt. Kein GitHub-Actions-Lauf für den aktuellen Head.
- Kein Live-Aufruf, Deployment, API-Schlüssel oder Kosten. Echte Auth-/CSRF-/Freigabe-/Audit-/Budgetdienste und API-Route fehlen weiterhin.

### KI-Council – Sicherheitsreview des Gateway-PR #38 (27.11.2026)

- Read-only-Codeprüfung des Draft-Branches `feature/portfolio-council-routing` nach dem synthetischen Relay-CI-Lauf [46030025648](https://github.com/mouzzlii/Kreislauf/actions/runs/46030025648), PR-Head `1e7abcc03021d6276a8ed947a1877646a367e808`. Ein Job mit zehn Schritten erfolgreich; keine echte Modell-Inferenz oder Kosten.
- **Kritischer Datenklassenfehler:** Der Task-Envelope-Validator akzeptiert ausschließlich `dataClassification: "internal"`. Der Task-Router erlaubt `KI-ARBEITSPLATZ`; der Relay liest bis zu vier freigegebene Dateien aus dem privaten Repository `mouzzlii/KI-Arbeitsplatz` und übergibt den resultierenden Quellkontext an GPT, Claude, Gemini und Grok. Nur Claude hat eine explizite EU-Route; GPT, Gemini und Grok sind nicht für private Quelltexte freigegeben. Dokumentationshinweise allein verhindern diesen Datenfluss nicht. Strukturierte Tasks müssen bis zu einer technischen Datenklassen-/Provider-/Regionsperre fail-closed deaktiviert bleiben.
- Der Gateway-Adapter speichert derzeit nur den Antworttext; tatsächliche Provider-/Modell-/Endpoint-/Request-Identität wird nicht verifiziert oder im Ergebnis protokolliert.
- Das Relay hat nur einen booleschen manuellen Budgetschalter, ein Tageslimit von zwei Debatten und Tokenlimits; keine verifizierte Preisobergrenze und keine atomare monetäre Budgetreservierung. Das Vercel-Budget von 5 USD ist ein Soft Cap und erfüllt den 0-EUR-Standard nicht.
- Council-Ablauf: vier unabhängige Erstanalysen laufen nacheinander; danach GPT-Synthese. Eine Peer-Review-Runde durch die anderen Modelle fehlt. Erstanalysen sollen parallelisiert und anschließend gegeneinander geprüft werden.
- PR #38 bleibt Draft/ungemergt und divergiert gegenüber `main` (Merge-Base `71fb0e07740150be13d40b1aef10ba269fe264b8`). Ahead-/Behind-Zahlen sind dynamisch und unmittelbar vor einer Konsolidierung neu zu prüfen; GitHub meldete zuletzt `mergeable=false`. Vercel-Preview scheiterte wegen `build-rate-limit`. Keine Integration ohne kontrollierte Konsolidierung und erneute Prüfung.
- Keine Secrets gelesen/geändert, keine API-/Gateway-Requests, keine Kosten, kein Merge und kein Deployment.

### KI-ARBEITSPLATZ PR #12 – strikte verschachtelte Antwortvalidierung (27.11.2026)

- Draft-PR #12, Branch `feat/offline-council-workbench`, Head `941198b4474c32bfe6ed40c0b3525889770d3a1f`; weiterhin offen, Draft und ungemergt.
- Der HTTP-Handler validiert nun das vollständige Antwortschema einschließlich verschachtelter Provider-/Review-Einträge, Identitätsmetadaten, Fehlercodes, Preflight und Synthesestatus. Unbekannte verschachtelte Felder werden vor der Clientantwort abgewiesen; zusätzliche Regression deckt unerwartete Schlüssel-/Metadatenweitergabe ab.
- Testquellstand: 18 Orchestrator- und 13 HTTP-Fälle. Die jüngsten Härtungsfälle sind noch nicht ausgeführt; für den exakten Head liefert die GitHub-Abfrage keinen Actions-Lauf. Frühere 17/17 bzw. 9/9 lokale Ergebnisse gelten nicht für die neuen Fälle.
- Branch ist gegenüber `main` divergiert (Merge-Base `259644f87b0de1fbb96233fcd46488a6c6ebdc1d`); Ahead-/Behind-Zahlen sind dynamisch und vor einer Konsolidierung neu zu prüfen.
- Keine Provideradapter, echte API-Route, produktive Auth-/CSRF-/Freigabe-/Audit-/Budgetdienste, ChatGPT-Synthese, Live-Aufrufe, Deployment oder Kosten.


### KI-ARBEITSPLATZ – Provider-Sitz-/Review-Vollständigkeit abgesichert (27.11.2026)
- Draft-PR #12 Head: d922ea382eaae3a51b03e95b2288a05fe27229e3; offen, Draft, ungemergt.
- HTTP-Antwortvalidator bindet Analysen an exakt genehmigte Provider, weist doppelte/fremde Sitze, Selbstreviews, fehlende/doppelte Review-Paare, inkonsistente Statuswerte sowie Null-/Malformed-Einträge ab. Review-Anzahl und Call-/Kosten-Preflight werden gegen die genehmigte Auswahl geprüft.
- Testquellstand: 18 Orchestrator- und 15 HTTP-Fälle. Historisch 17/17 bzw. 9/9 vor den jüngsten Ergänzungen lokal bestanden; alle neuen Härtungsfälle bleiben ungeprüft. Node.js 22.16 ist in der Arbeitsumgebung vorhanden, aber das private Repository konnte wegen fehlender Netzwerkauflösung nicht in den lokalen Testcontainer geladen werden; für den aktuellen Head liegt auch kein Actions-Lauf vor.
- Keine echte Auth-/CSRF-/Freigabe-/Audit-/Budgetdienst-Anbindung, keine Provideradapter, kein Live-Aufruf, kein Deployment und keine Kosten.


### KI-ARBEITSPLATZ – finaler Stand dieses GO-Zyklus (27.11.2026)
- Draft-PR #12 aktueller Head nach Readback: 00c8e5e160b91d97667da56124bc22fb39867b8c; offen, Draft, ungemergt. Geänderte Dateien: 17.
- Serverseitige Council-Grenze wurde zusätzlich gehärtet: log-sichere Auftragskennungen, kanonische HTTPS-Origin-Allowlist, Kontrolle von Auth-Subject-IDs ohne unnötige Einschränkung opaker IDs, striktes vollständiges Ergebnis-/Identitätsschema, exakte Bindung aller Analyse-Sitze an genehmigte Provider und vollständige gerichtete Peer-Review-Paare.
- Testquellstand: 18 Orchestrator- und 15 HTTP-Fälle. Historisch waren 17/17 bzw. 9/9 vor den jüngsten Ergänzungen lokal bestanden; neue Härtungsfälle nicht ausgeführt. Node.js 22.16 ist verfügbar, aber das private Repository konnte wegen fehlender DNS-/Netzwerkauflösung nicht in den lokalen Testcontainer geladen werden.
- GitHub Actions hat für den aktuellen Head keinen Lauf geliefert. Vercel-Statuscheck bleibt wegen Free-Tier-Deployment-Limit auf failure; kein erneuter Deploymentversuch.
- Keine echte Server-Komposition, persistente Auth-/CSRF-/Freigabe-/Audit-/Budgetdienste, Provideradapter, Synthese, Live-Inferenz, Deployment, Browser-/Android-Abnahme oder Kosten. PR bleibt Draft.


### KI-ARBEITSPLATZ – Budget-/Run-Lifecycle-Spezifikation und PR-Abgleich (27.11.2026)
- Draft-PR #12 ist weiterhin offen und nicht gemergt. Aktueller Head nach Readback: `ea20e6eb8e9f9b17688972b04b534232f054d696`; 18 geänderte Dateien. [PR #12](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/12).
- Neu ergänzt: `docs/COUNCIL-BUDGET-LIFECYCLE.md` definiert einen transaktionalen Startvertrag für Freigabe, Idempotenz, Budgetreservierung, Run-/Audit-Anlage, Provider-Dispatch-Zustände, Crash-Recovery, Usage-Reconciliation und idempotente Kostenfinalisierung. Der Vertrag ist Spezifikation, keine implementierte Datenbank-/Auth-/Budgetlösung.
- Die bestehende serverseitige Grenze hat eine offene Designlücke: Der aktuelle Handler verbraucht eine Einmalfreigabe und schreibt danach Audit; ohne gemeinsame Transaktion könnte ein Audit-Ausfall eine Freigabe verbrauchen, obwohl kein Dispatch stattfindet. Vor Live-Betrieb muss dies durch `prepareRunAtomically` oder eine gleichwertige Transaktion ersetzt werden.
- PR-Abgleich meldet Branch-Divergenz: 106 Commits ahead und 37 behind gegenüber `main`; PR ist nicht mergeable. Keine Rebase-/Merge-Aktion vorgenommen. Erst Baseline-/Konfliktanalyse und erneute Prüfung aller Änderungen, bevor eine Integration erwogen wird.
- GitHub Actions für den aktuellen Head lieferte 0 PR-Workflow-Runs; Reviews und Review-Threads: 0. Das ist kein Testnachweis. Historische 17/17 bzw. 9/9 Testläufe beziehen sich auf einen älteren Quellstand; 18 Orchestrator- und 15 HTTP-Testfälle sind vorhanden, die jüngsten Härtungsfälle sind nicht ausgeführt.
- Vercel-Deployment bleibt blockiert durch das zuvor dokumentierte Free-Tier-Limit; kein neuer Deploymentversuch. Keine Browser-/Android-Abnahme, keine Provideradapter, keine Live-Aufrufe, keine Kosten.
- Keine vorhandene KREISLAUF-Supabase-Datenbank ungeprüft wiederverwendet; kein konkreter Speicher-/Auth-Anbieter festgelegt.


## KI-ARBEITSPLATZ – aktueller technischer Nachtrag (27.11.2026)

- Draft PR [#12](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/12), Branch `feat/offline-council-workbench`, aktueller Head nach GitHub-Readback: `8498028a621126382e74044d5f586b028f4e18e1`; offen, Draft, ungemergt, 18 geänderte Dateien. Branch-Vergleich: 106 Commits voraus, 38 zurück; `mergeable=false`. Keine Zusammenführung.
- Budget-Lifecycle: Orchestrator verlangt `reserveBudget()` und `settleBudget()`. Nach möglichem Dispatch bleibt die Reservierung konservativ `pending_reconciliation`; Freigabe des Restbetrags ist erst nach vertrauenswürdigen Provider-Usage-Daten vorgesehen. Persistente atomare Transaktion, Idempotenz-/Crash-Recovery-Implementierung und Usage-Reconciliation fehlen.
- HTTP-Fehlerbehandlung verbessert: `budget_settlement_failed` wird als HTTP 503 statt HTTP 409 ausgegeben. Ein neuer synthetischer HTTP-Regressionstest prüft die sichere Status-/JSON-Antwort.
- Aktueller Testquellstand: 22 Orchestrator- und 16 HTTP-Fälle. Für den exakten Head liefert die GitHub-Actions-Abfrage keinen Lauf; der neue Test und die jüngsten Härtungen sind nicht als ausgeführt bestätigt. Der Commit-Status zeigt den fehlgeschlagenen Vercel-Check.
- Vercel-Bot meldet `api-deployments-free-per-day` mit mehr als 100 Deployments innerhalb von 24 Stunden. Das kostenlose Tageslimit blockiert weitere Deployments; keine weiteren Deployments auslösen und kein Upgrade ohne Freigabe.
- Keine echte Provider-Inferenz, keine Kosten, keine produktive API-Route, keine produktive Auth-/CSRF-/Freigabe-/Audit-/Budgetintegration, keine Browser-/Android-Abnahme. PR bleibt Draft.


## Nachtrag KI-Council und KI-Arbeitsplatz – 2026-11-28

- Maßgebliche globale Arbeitsverfassung ist inzwischen **MAINPROMPT 2.2.2** in mouzzlii/KI-Arbeitsplatz; ältere Versionsangaben in diesem historischen Baseline-Text sind überholt.
- **KREISLAUF PR #38** bleibt der vorhandene zentrale Portfolio-/Relay-Kandidat. PR #39 ist geschlossen und wird nicht zusätzlich integriert. PR #38 ist offen, Draft und hat 0 Reviews. Der aktuelle Branchvergleich gegen main (Basis 09b55dca1042427a2693d40ebd5747bc918a186b) ist diverged: **163 Commits voraus, 104 zurück**, 15 geänderte Dateien, Merge-Base 71fb0e07740150be13d40b1aef10ba269fe264b8. Kein Rebase oder Merge.
- Frühere Relay-/Build-CI-Erfolge beziehen sich auf ältere PR-Heads. Der letzte dokumentierte Datenschutz-Readback auf Head a74d8b3efec122ff24b166c05cf7b39499c51d61 weist keinen neuen Actions-Lauf nach. Die alte READY-Preview ist kein Nachweis für den aktuellen Branch-Head; Vercel meldete das Free-Tier-Limit api-deployments-free-per-day. Keine weiteren Deployments oder Upgrades ohne Freigabe.
- Der Workflow auf main .github/workflows/ai-team-communication.yml wurde mit Commit 2e550e73134c12053318c462b0f70c0f53bba8ef durch false && auf Job-Ebene hart deaktiviert. AI_TEAM_SETUP.md dokumentiert dies mit Commit 09b55dca1042427a2693d40ebd5747bc918a186b. Der historische direkte Provider-Code bleibt vorhanden, kann über diesen Workflow aber nicht starten, solange die Sperre besteht.
- PR #38 enthält ebenfalls die harte false &&-Sperre und den Gateway-Umbau auf die vier Aliase GPT, Claude, Gemini und Grok. Das ist weiterhin Konfiguration/Implementierung auf einem Draft-Branch, kein Live-Council. Llama bleibt ohne nachgewiesene EU-Verarbeitung für vertrauliche Inhalte ausgeschlossen.
- Die fünf Vercel-Aliase sind aktiv konfiguriert; das Projektbudget von 5 USD/Monat ist ein Soft Cap und keine Freigabe. Die maßgebliche Zusatzkostenfreigabe bleibt **0 EUR**. Ein zusätzlicher Alias-Inferenzversuch wurde mit HTTP 403 abgewiesen; keine Modellantwort kam zurück, die anschließende Projekt-Usage-Abfrage enthielt keine Request-Zeilen. Keine weiteren Versuche.
- **KI-Arbeitsplatz PR #12** in mouzzlii/KI-Arbeitsplatz ist eine separate Offline-/Mock-Workbench mit synthetischen Rollen und Server-Bausteinen, keine produktive Live-Provider-Integration. Auch dieser Branch ist stark divergiert und bleibt offen/Draft. Nicht mit dem KREISLAUF-Relay zusammenführen, bevor die Zuständigkeiten und Übergabeschnittstelle gezielt abgeglichen sind.
- Das Vercel-Projekt collective-intelligence-council ist eine separate Eve-Prototypbereitstellung ohne nachgewiesene GitHub-Quellverknüpfung. Es ist nicht mit dem KREISLAUF-Relay oder der KI-Arbeitsplatz-PWA gleichzusetzen.

**Nächster sicherer Schritt:** Keine der divergierten Draft-Linien mergen. Die bestehende main-Sperre beibehalten; als Nächstes eine kontrollierte Konsolidierung der Council-Architektur auf Basis des aktuellen main vorbereiten und vor jeder späteren Aktivierung eine numerische, anwendungsseitige Kostenobergrenze mit atomarer Reservierung und ausdrücklicher Nutzerfreigabe nachweisen.


## 11. Portfolio-Nachtrag – verifizierter Stand 30.11.2026

Dieser Nachtrag ergänzt die Baseline vom 29.11.2026. Er ersetzt keine projektspezifische Spezifikation. Statusangaben beziehen sich auf die unten genannten Branches, PRs und CI-Nachweise.

### DOUBLE-YOU – übergeordnete Plattformentscheidung

- DOUBLE-YOU ist die Dachplattform und das zentrale Membership-/Sharing-System, nicht eine neue monolithische Super-App.
- Die Fachanwendungen bleiben eigenständige Apps mit eigenen Produkt-, Daten- und Berechtigungsgrenzen.
- Beschlossenes Zielbild: eine gemeinsame DOUBLE-YOU-ID, Google-Anmeldung als gewünschter Einstieg, ein gemeinsames Abo für den Zugang zu den eigenen Apps, appübergreifendes Sharing, Berechtigungen und Abrechnung.
- Ergänzende Geschäftssäulen: Partner Network (Provisionen, Reseller-/Lizenzmargen, White-Label/API- und Platzierungsmodelle) sowie Innovation Exchange (Ideen, Wissen, Mitarbeit, Materialien, Kontakte, Nachfrage und Kooperation).
- Externe Programme nur mit nachgewiesenen Partner-, Lizenz-, API-, White-Label- oder Weiterverkaufsrechten einbinden.
- Status: strategisch beschlossen, aber noch keine nachgewiesene Implementierung, Google-OAuth-Verbindung, Abrechnung oder gemeinsamer Produktionsbetrieb. Keine bestehende App wird dadurch automatisch technisch gekoppelt.

### TRAKUNA – aktueller Arbeitsstand

- Kanonische Android-Quelle bleibt `mouzzlii/Pakete-Scanner`; historische/private Repositories sind keine aktuelle App-Quelle.
- PR #20: Alpha-GLS-Korrektur für den bestätigten numerischen Wert `8721335813708`; automatische Zuordnung nur bei tatsächlich gemeldetem `CODE_128`. GitHub Actions meldete für den zugehörigen Commit einen erfolgreichen Build-/Testlauf. PR bleibt Draft und ungemergt.
- PR #19: getrennte Beta-App `at.trakuna.beta`, Version `3.3.0-beta.1`, Herstellerportal-Übergabe und unveränderte Original-PDF-Übergabe an Android Print Framework. Der erste CI-Lauf scheiterte bei Android Lint (`AppLinkUrlError`, `AndroidManifest.xml:27`, fehlende URL im PDF-`VIEW`-Intent-Filter). Das Entfernen nur der `BROWSABLE`-Kategorie reichte nicht: zwei neue Läufe auf Commit `e11cd07209cc96a3f8e78a3b910e810d576bc9f0` scheiterten erneut am selben Lint-Fehler. Daraufhin wurde der nicht benötigte PDF-`VIEW`-Intent-Filter vollständig entfernt; die Beta nimmt Partner-PDFs nun über den vorgesehenen `ACTION_SEND`-Weg an (Commit `84487963bd4a4f52f5ee3cef936f06ea54a84134`). Für diesen aktuellen Head sind zwei GitHub-Checks gestartet und beim letzten Read-back noch `in_progress`; Erfolg/Fehlschlag ist daher offen. APK-Artefakt und physischer Druck bleiben unbestätigt.
- PR #18: GLS-Primary2D-/ShipIT-Matrix und engere DPD-Erkennung; der aktuelle Head besitzt keinen nachgewiesenen CI-Lauf. Reale GLS-/DPD-Etiketten müssen praktisch geprüft werden.
- PR #17 bleibt TEST ONLY; keine Live-Portale, Buchungen oder Druckjobs. PR #16 enthält eine dokumentierte Abweichung zwischen der vom Nutzer bestätigten Basis 3.1.2.5 und dem älteren Entwicklungsstand 3.2.1.1/3.2.1.5. Diese Versions-/Quellbasis ist vor Release oder Merge eindeutig abzugleichen.
- Kein bestätigter Ende-zu-Ende-Test auf dem Zieltelefon, mit echten Geschäftskundenportalen oder einem physischen Drucker. Keine Carrier-API oder automatische Buchung behaupten.

### KREISLAUF – Menschheitsfamilie und Hosting

- PR #65 ist die gemeinsame Dokumentations-/Portfolio-Baseline für KREISLAUF und Menschheitsfamilie; Stand dieses Nachtrags: Draft, offen, ungemergt. Keine Produktionsfreigabe.
- Council-Kandidat PR #63: Relay-CI und Projekt-Build-CI erfolgreich auf dem dokumentierten Code-Commit; PR bleibt Draft. Live-Aufrufe bleiben doppelt gesperrt. Vercel-Preview/Check war durch `build-rate-limit` blockiert. Keine echte unabhängige Modell-Inferenz oder Peer-Review-Runde nachgewiesen; Zusatzbudget bleibt 0 EUR.
- PR #68: offizieller Netlify-TanStack-Start-Adapter in isolierter CI erfolgreich geprüft. Kein Nachweis eines produktiven Netlify-Deployments, echter Functions-/Datenbankverbindung oder erfolgreicher OAuth-Callbacks.
- PR #67: isolierter Netlify-Nitro-Buildpfad mit dokumentierten CI-Checks; kein Produktionswechsel. PR #66 dokumentiert Cloudflare-Workers-Bereitschaft und offene Auth-/Datenbank-Portierung.
- Vercel bleibt unverändert der bestehende Produktionspfad, bis eine vollständige Alternative einschließlich Auth, Datenbank, PWA, Sicherheit und realem Deployment abgenommen ist.

### Weitere Produkt- und Forschungsstränge

- **RE:SOURCE / BIO-PRINT / BIO-ABSORBER:** drei gleichwertige Säulen: biologische und bio-basierte Stoffe/Materialien herstellen, Recycling verbessern und sämtliche Rest-/Abfallströme in Rohstoffe, Materialien, Energie oder Produkte überführen. Stoffströme vollständig erfassen – fest, flüssig und gasförmig, einschließlich belasteter, gemischter und gefährlicher Ströme – und nach Analyse, sicherer Trennung, Rückgewinnung und Verwertung bewerten. Materialportfolio getrennt führen: 100 % natürliche/biobasierte Primärmaterialien, 100 % recycelte natürliche Materialien, 100 % recycelte Materialien sowie abgestufte Hybrid-/Verbundmaterialien. Österreich ist erster operativer Markt; Forschungshorizont bleibt international. Merinowolle ist ein zu prüfender Rohstoff-/Anwendungsstrang, kein bereits validiertes Produkt.

**Erste öffentliche Recherche zu Schaf-/Merinowolle (30.11.2026; überwiegend Schafwoll-Evidenz, nicht automatisch Merino-spezifisch):**
- Eine systematische Review von 2026 wertet 44 Studien zu Roh-/Abfallwolle in Polymer- und mineralischen Verbundwerkstoffen aus. Potenzial besteht u. a. bei Zähigkeit/Impact, Dämmung und Akustik; Ergebnisse sind jedoch stark prozess- und matrixabhängig. Feuchteaufnahme, Dauerhaftigkeit, Faser-Matrix-Haftung, Porosität und Brandverhalten sind zentrale Hürden. Quelle: https://doi.org/10.3390/jcs10020104
- Eine Review von 2024 beschreibt Forschungsansätze für Bau-/Akustikdämmung sowie Adsorption von Schwermetallen, Nitrat und ausgewählten VOCs/Formaldehyd. Das sind anwendungs- und stoffabhängige Labor-/Forschungsbefunde, keine Trinkwasser- oder Luftreinigungszulassung. Quelle: https://doi.org/10.3390/pr12050963
- Österreichisches Projekt SchaWoMi (HBLFA Raumberg-Gumpenstein; Laufzeit 01.02.2025–31.10.2026) untersucht heimische Rohwolle als Einstreu gemeinsam mit Stroh und anschließende Kompostierung. Die Projektseite nennt für 2023 rund 392.000 Schafe und knapp 800.000 kg erzeugte Wolle; veröffentlichte Endergebnisse der Versuche sind in dieser Recherche noch nicht belegt. Quelle: https://dafne.at/projekte/schawomi
- Eine österreichisch geprägte chemo-enzymatische Forschungsarbeit zeigt die selektive Entfernung von Wolle aus Wolle/PET/Elastan-Textilmischungen und die Rückgewinnung von PET-Fasern; die Wolle wurde innerhalb von acht Stunden enzymatisch entfernt. Das ist ein Forschungsnachweis, keine automatisch wirtschaftliche Großanlage. Quelle: https://doi.org/10.1177/0734242X241276089
- Biotechnologische Hydrolyse/Kompostierung kann laut EU-Review zu Dünger-/Biogas-Substraten sowie Peptiden, Aminosäuren und keratinolytischen Enzymen führen; konventionelle physikalisch-chemische Verfahren können Aminosäuren zerstören und Energie verbrauchen. Quelle: https://doi.org/10.1007/s10163-020-01121-3

**Vorläufige Prüf-Reihenfolge:** (1) sortenreine Wiederverwendung und textile Rückführung, (2) Dämm-/Akustikvliese und Formteile, (3) landwirtschaftliche Einstreu/Kompostierung, (4) kontaminationsspezifische Sorbentien mit sicherem Rückstandspfad, (5) enzymatische/biotechnologische Keratin- und Aminosäuregewinnung, (6) selektive Trennung von Mischtextilien. Jede Route braucht eine Stoffeingangsprüfung (Faserfeinheit, Länge, Wollfett, Feuchte, Verschmutzung, Pestizide/Schwermetalle, Farbstoffe, Mischfasern), Massen-/Energiebilanz, Prozesswasser-/Abgasbehandlung, Produktqualität, Rechtsprüfung und belastbare Abnehmer.
- **SCAN-PROFIT:** Version 2.0.66 als dokumentierte Basis; Preisvergleiche bleiben manuell und quellenbasiert. Keine Live-Preise oder Händlergleichheit erfinden. PRs #20/#21 sind Drafts; der lokale Prüflauf 22/22 ist kein Ersatz für den fehlenden aktuellen vollständigen CI-/Static-Build-Nachweis.
- **CHRONOS:** lokales Fotoarchiv mit getrennten Desktop-/Android-Apps und gemeinsamer späterer Such-/Schnittstellenvision. Originalspeicherorte bleiben geschützt; keine ungeprüfte Verschiebung oder Änderung von Originalen. Windows-Backup/Restore bleibt bis zur DACL-Erstellung und Read-back-Verifikation gesperrt.
- **BOOK YOUR COOK:** eigenständige Buchungsplattform. Operative Funktionen wie Zahlungsabwicklung, Liefer-/Logistikleistungen, Identitätsprüfung, Messaging und Hosting bevorzugt an geeignete etablierte Anbieter auslagern, wenn Gebühren, Verfügbarkeit, Haftung, Datenkontrolle und Deckungsbeitrag nachweislich passen. Aktuelle sichtbare Draft-Reihe: PR #19 dokumentiert Buchungs-/Zahlungsentscheidungen, #20 trennt Kundenannahme von interner Freigabe, #21 erfasst extern abgewickelte Zahlungen mit Belegspur, #22 verlangt auditierte Abschlussgründe und #23 ergänzt einen Kunden-Storno-/Rücktrittswunsch mit geprüfter Betriebsentscheidung. Alle bleiben Draft/offen; keine Migration, Edge-Function-Deployments oder produktiven Kundendatenänderungen. PR #23s GitHub-Actions-Läufe scheiterten vor dem ersten Job-Schritt; 30 gezielte statische Prüfungen bestanden, vollständige npm-/PostgreSQL-/Supabase-Integrationstests bleiben offen. Keine Live-Zahlungs-, Supabase- oder E-Mail-Aktion.
- **JOBPLATTFORM AT:** eigenständiges österreichweites Projekt im privaten Repository `mouzzlii/jobplattform-at`; Zielgruppen Arbeiter, Angestellte, Freiberufler und Lehrlinge; Priorität A ist beschlossen. PR #2 ist Draft und ergänzt einen mobilen Login-Einstieg plus Demo-Plattform mit sechs Beispielinseraten, Suche/Filtern, neun Bundesländern, vier Kategorien und lokaler Profilpräferenz. Loginfelder bleiben deaktiviert; Authentifizierung, Registrierung, Passwort-Wiederherstellung, Arbeitgeberfreigabe und serverseitige Mandanten-/Rollenprüfung sind nicht implementiert. GitHub Actions erhielt keinen Hosted Runner und führte keine Steps aus; kein CI-Erfolg. PR #1 korrigiert die Readiness-Dokumentation. Keine Produktionsreife oder echte Bewerber-/Arbeitgeberdaten.
- **INSERAT-PROFI AI:** eigenständige Inseratsproduktion; keine automatische willhaben-Veröffentlichung oder Import-API behaupten.
- **W-/XPHONE:** W-PHONE bleibt Technologie-/Markenrichtung; XPHONE ist eine weiterzuentwickelnde Produktidee. DOUBLE-YOU ist die neue Dachplattformentscheidung. Keine dieser Bezeichnungen belegt bereits eine fertige gemeinsame Geräte-/App-Architektur.
- **Ideen-/Innovationsbörse:** AIRLESS, Implosionsmotor, VR-SCENT, HOLO-COM, NEURO-LINK, VR-Kugel-Arena, Simulator, Techno-Club und ReFlex zunächst nach Reifegrad, Schutzrechten, Machbarkeit, Kosten und Markt validieren; nicht automatisch zu aktiven Entwicklungsprojekten erklären.

### Arbeitspriorität und Nachweisgrenzen

1. TRAKUNA: Beta-Lint-Fix neu prüfen, GLS-/DPD-Erkennung absichern und Version-/Quellbasis vor einer Freigabe auflösen.
2. RE:SOURCE/BIO-PRINT: Stoffstrom- und Materialportfolio als belastbare Forschungs-/Wirtschaftlichkeitsbaseline strukturieren.
3. KREISLAUF/Menschheitsfamilie: PR #65 sauber aktuell halten; Council-Sicherheit und kostengünstige Hosting-Alternative ohne Produktionsrisiko weiterprüfen.
4. DOUBLE-YOU: Architektur- und Geschäftsmodell präzisieren, ohne die eigenständigen Fach-Apps zu einer monolithischen App zusammenzuziehen.
5. SCAN-PROFIT, CHRONOS, Jobplattform und BOOK YOUR COOK anschließend nach Risiko, wirtschaftlichem Potenzial und vorhandener Implementierung fortsetzen.

Alle Aussagen zu Tests, CI, Deployments, Providerantworten und Praxisbetrieb sind an den jeweiligen Commit gebunden. Ein Draft, ein erfolgreicher Teiltest oder ein READY-Preview ersetzt keine Ende-zu-Ende-Abnahme.
