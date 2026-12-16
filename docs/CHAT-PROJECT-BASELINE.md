# Projektportfolio und chatbasierter Projektkontext

**Ursprünglicher Baseline-Stand:** 02.12.2026
**Aktualitätsnachtrag:** 11.12.2026  
**Zweck:** Diese Übersicht bündelt bestätigte Projektentscheidungen, kanonische Repositories, Abhängigkeiten, Statusnachweise und offene Aufgaben. Sie ist ein Navigations- und Koordinationsdokument, keine globale Arbeitsverfassung und kein Ersatz für projektspezifische Spezifikationen, Quellcode, Tests oder Freigaben.

**Aktualitätsregel:** Die Abschnitte mit Stichtag 02.12.2026 und früher sowie der Archiv- und Konsolidierungsindex vom 07.12.2026 sind historische Projekt- und Entscheidungsstände. Für den letzten gezielten cross-project Read-back gelten der Nachtrag vom 11.12.2026 und der [maschinenlesbare Projektkatalog](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/app/project-catalog.json). Der Nachtrag nennt seinen begrenzten Prüfumfang; nicht erneut gelesene Projekte behalten ihren letzten datierten Status und gelten nicht automatisch als aktuell verifiziert. Dieser KREISLAUF-Text bleibt die KREISLAUF-spezifische Entscheidungs- und Historienquelle.

## Aktualitätsnachtrag – Read-back vom 11.12.2026

Dieser gezielte Read-back aktualisiert nur die nachfolgend genannten Projektstränge. Geprüft wurden die aktuellen GitHub-PR-Refs, relevante Branch-Vergleiche, exakte Commit-CI-Läufe und verfügbare Artefakte. Es handelt sich **nicht** um eine vollständige Neuprüfung aller Portfolio-Repositories, Chats, Projekte oder externen Systeme. Ältere Abschnitte bleiben als Historie erhalten.

- **Globale Arbeitsverfassung:** MAINPROMPT **4.0.1**, Stand 13.12.2026, ist die kanonische Fassung auf `mouzzlii/KI-Arbeitsplatz/main` (Read-back Blob-SHA `26260cffb4aec3ade6e43ecee4005270c526aa84`). Sie ergänzt verbindlich, abgeschlossene sichere Projektänderungen standardmäßig auf dem zuständigen `main` zu synchronisieren; ungeprüfte oder riskante Teile bleiben geschützt. Releases, Deployments, Produktionsänderungen, irreversible Löschungen und Zusatzkosten bleiben gesonderte Freigabepunkte.

- **Erfahrungs- und Qualitätsprotokoll:** [QUALITY-LESSONS-PLAYBOOK.md](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/QUALITY-LESSONS-PLAYBOOK.md) wurde am 11.12. mit konkreten, projektübergreifenden Regeln aktualisiert (Commit `65b6fd67af81d97e0c2beca12ab54f10c9640fc4`). Neu festgehalten: mobile Kameradialoge responsiv und scrollbar gestalten, bei Kamera-Fehlern einen verständlichen manuellen Ersatzpfad bieten sowie private Actions-Läufe ohne gestartete Schritte als Infrastrukturblockade behandeln und identische Fehlversuche nicht wiederholen. Die projektspezifischen Nachweise bleiben in dieser Baseline und den jeweiligen Projektdateien.

- **Die Chroniken der vergessenen Reiche – Weihnachtsprojekt:** Repository [chroniken-der-vergessenen-reiche](https://github.com/mouzzlii/chroniken-der-vergessenen-reiche). Verbindliche Richtung: zusammenhängendes Fantasy-Abenteuer mit lebendigen Quests, Gefährten, Entscheidungen und Folgen; Vier-Spiele-Hub und Atlas-only-Endprodukt sind verworfen. Aktiver Rework: [Draft-PR #59](https://github.com/mouzzlii/chroniken-der-vergessenen-reiche/pull/59), Branch `feature/living-chronicle-quest-weave-20261213`, aktueller Head beim Read-back 14.12.2026 `464c6a16df4792198e1913f46cfa8f8e65c8c1d9`, Basis [PR #54](https://github.com/mouzzlii/chroniken-der-vergessenen-reiche/pull/54) / `fix/dad-memory-friendly-atlas-20261211` (`7dee32b8314cede6ab5755ab81b74b3811aee558`); PR #54 und vorgelagerter PR #53 bleiben offen, Draft und ungemergt. PR #59 ist offen, Draft, nicht gemergt und beim Read-back mergeable. Der Testzweig enthält 20 deklarierte Node-Testfälle; der neu ergänzte produktive Save-/Restore-Test wurde gezielt im isolierten V8-Harness bestanden (Legacy-Saves und beschädigtes JSON eingeschlossen). Das ist kein nativer vollständiger `npm test`-Lauf. Exakter PR-Head besitzt keine zugeordneten PR-/Push-Actions. Native Node-Suite, Offline-Export, APK-Build, Android-WebView und Smartphone-/Tablet-Abnahme bleiben offen. Keine APK, kein Release, kein Merge und keine Geräteabnahme behauptet. **Status: questbasiertes Rework implementiert, gezielte Speicherregression geprüft, Weihnachtsabnahme offen; Zieltermin 24.12.2026.**

- **TRAKUNA:** Kanonisches Repository [Pakete-Scanner](https://github.com/mouzzlii/Pakete-Scanner). Aktuelle offene Draft-Kette: [PR #58](https://github.com/mouzzlii/Pakete-Scanner/pull/58) (`fix/trakuna-scan-ambiguous-12digit-review-2026-12-10`, aktueller Head `83dbd2bb716f6be6e2b9d486c36aa0a1bb5c4b12`, 29 Commits) baut auf [PR #57](https://github.com/mouzzlii/Pakete-Scanner/pull/57) auf (Head `a18f5ab3c6a43503536023277070e628b483a21b`); PR #57 enthält den älteren Beta-6-Stand aus PR #56. Beta **3.3.0-beta.7**: GitHub Actions [Run #48830542140](https://github.com/mouzzlii/Pakete-Scanner/actions/runs/48830542140) für den aktuellen PR-#58-Head vollständig erfolgreich. Erfolgreich waren Android-Instrumentierungstests für Vault/Übergabe/Etikettenarchiv, Unit-Tests, Android-Lint, APK-Build, Vault-Konfigurations- und APK-Identitätsprüfung sowie Artefakt-Upload. Aktuelles Artefakt-ID `16545994214`, `TRAKUNA-Beta-3.3.0-beta.7`, ZIP-SHA-256 `b660d18ec3ad3ed61314d139009d1df7c486c7b0dc9452fe51e9624a28849035`; enthaltene APK `app-debug.apk`, 33.576.716 Bytes, SHA-256 `8d8c32ae4315e032e2a38ed383cfe3e580d4e4ad13fe7d330bee4dfb5cc3e43b`. ZIP-Integrität geprüft; das entpackte APK wurde als Android-Paket erkannt und sein Hash entspricht exakt dem Artefaktinhalt. Verfügbar bis 10.01.2027 17:03 UTC. **Nachkorrektur am 11.12.:** Commit `83dbd2bb716f6be6e2b9d486c36aa0a1bb5c4b12` macht die Live-Scanner-Vorschau von der Bildschirmhöhe abhängig, begrenzt die Dialoghöhe mit Scrollmöglichkeit und zeigt bei einem Kamera-Startfehler eine verständliche Meldung mit Rückweg zur manuellen Eingabe statt den Dialog kommentarlos zu schließen. Barcode-/Carrier- und Auto-Accept-Regeln wurden nicht verändert. PR #57 ergänzt die dauerhafte Original-PDF-Ablage mit expliziter Seiten-/Sendungszuordnung; diese Basis wurde im PR-#58-Lauf mitgeprüft. Nicht erledigt sind reale Pixel-/Shopdrucker-/Partnerportaltests, echte Anbieterbestätigungen (Issue [#53](https://github.com/mouzzlii/Pakete-Scanner/issues/53)), Rollen/Mehrgeräte-Sync (Issue [#47](https://github.com/mouzzlii/Pakete-Scanner/issues/47)) sowie die P3-Messung der tatsächlichen Zeitersparnis. Keine automatische Buchung und keine echte Partnerbestätigung werden behauptet.

- **UNDERGROUND SCOOTER RACING:** Eigenständiges Spielmodul im Repository [Kreislauf](https://github.com/mouzzlii/Kreislauf), nicht Teil der Tauschplattform. **Aktueller Stand: 0.9.14 auf `main`, Commit `6636ac2a5f542eab24bd9880c4ce14cafb430e21`.** Die geprüfte Erweiterung entstand auf Branch `feature/underground-scooter-traffic-nearmiss-20261214`, Head `2725a18d9081a3f15e53b81fcac56ac3add8c84c`; sechs Spiel-/Test-/Dokumentationsdateien wurden selektiv integriert, die temporären Feature-Branch-Workflow-Trigger blieben aus `main` heraus. **Enthalten:** 256 prozedurale Gebäude in elf Bezirken, elf Renn-/Event-Hotspots, 30 Pfand-Sammelobjekte, acht Stuntzonen, fünf Kartierungs-Sender, sechs Straßenbegegnungen, sieben prozedurale Bewohner und fünf Questlinien. Sechs Event-Formate (Trick-Jam, Zeitprüfung, Rundkurs, Enduro, Sprint und Checkpoint-Rallye) besitzen eigene Siegbedingungen. Die Checkpoint-Rallye verlangt sechs sichtbare Dreispur-Tore in fester Reihenfolge (Mitte, Links, Rechts, Mitte, Rechts, Links); nur die tatsächliche Scooter-Position im geöffneten Korridor (max. 0,46 m Zentrierabweichung) zählt. **Neu in 0.9.14:** zehn bewegte Verkehrsteilnehmer unterstützen eine Fahrtechnik-Herausforderung: saubere Hochgeschwindigkeits-Passagen im Abstand von 2,20–3,55 m bei mindestens 10 m/s lösen Near-Miss-Combos aus. Die Kette läuft nach 4,5 Sekunden aus; jedes Fahrzeug hat neun Sekunden Sperre. Spielguthaben-Belohnungen steigen von 0,05 € bis maximal 0,25 € pro Passage. Zu enge Vorbeifahrten bleiben Zusammenstöße und werden nicht belohnt. Die befahrbare Stadtgrenze wächst von 132 m bis maximal 236 m. Pfand wird erst nach regulärem Story- oder Event-Rennabschluss gutgeschrieben; Schnorrer können nur bei Stillstand etwas nehmen; Fake-Werkstätten lösen keine automatische Zahlung aus. Vanessas Quest verlangt eine tatsächliche Abfahrt vom Treffpunkt und Rückkehr nach mindestens 42 m; der Zustand wird gespeichert. **Prüfungen am exakten Main-Spielcode-Commit `6636ac2a5f542eab24bd9880c4ce14cafb430e21`:** Android-Run [#49178982725](https://github.com/mouzzlii/Kreislauf/actions/runs/49178982725) erfolgreich einschließlich Quelltests, Offline-Bundle, APK-Build und Artefakt-Upload; Web-Paritäts-Run [#49178982665](https://github.com/mouzzlii/Kreislauf/actions/runs/49178982665) erfolgreich; repositoryweiter Main-Run [#49178982728](https://github.com/mouzzlii/Kreislauf/actions/runs/49178982728) erfolgreich einschließlich TypeScript, Tests, Lint und Produktions-Build. Der anschließende Baseline-Dokumentationsstand wurde mit Main-Run [#49179044530](https://github.com/mouzzlii/Kreislauf/actions/runs/49179044530) ebenfalls erfolgreich geprüft. APK-Testartefakt-ID `16702728489`, `underground-scooter-racing-apk`, 4.002.624 Bytes, verfügbar bis 27.12.2026 23:30:56 UTC; Download über den Artefaktbereich des Android-Runs. **Abnahmegrenzen:** CI-Testbuild, kein Release. Pixel-10-Pro-Praxistest, HP-ProBook-FPS-/Wärme-/Akkutest, reale Bewegungssteuerungsprüfung und abschließende Spielabnahme bleiben offen. Es erfolgte kein Release und kein Deployment.

- **ALL-SCAN:** Default-Branch ist `develop`. Offener Konsolidierungs-Draft [PR #9](https://github.com/mouzzlii/ALL-SCAN/pull/9), aktueller Head `5d18ac59d2aaac8a57e6be76ed199efb6add6eb3`, liegt 18 Commits vor `develop` und 0 zurück. PR #7 ist Vorfahr dieses Branches. Der `product-lookup.js`-Blob in PR #9 ist identisch mit PR #6; die Händler-Promotion-Validierung aus PR #8 ist in `worker.js` vorhanden und die entsprechende Regression in `regression-fixes.test.js` enthalten. Die Open-Prices-Quellzuordnung ist gegen den Upstream-Quellstand [openfoodfacts/open-prices `f7ae139`](https://github.com/openfoodfacts/open-prices/tree/f7ae139a4c4182e17bbb19237e9cd48c7f672531) gegengeprüft: `SOURCE_LIST` enthält `off`, `obf`, `opff` und `opf`; `product__source` ist im Preise-API-Filter als ChoiceFilter definiert und die Upstream-Tests prüfen den Filter mit `product__source=off`. ALL-SCAN mappt die vier Produktarten auf genau diese Werte. Das bestätigt den Source-Vertrag im Code, ist aber keine Live-API-Abfrage. Der neue Testcommit ergänzt D1-Prüfungen, dass die Moderationsvorschau Tageslimit und Duplikate so berücksichtigt wie die endgültige Punktegutschrift. Die SQL-Vorschau in `listModerationQueue()` und `getRewardSummary()` enthält dafür jetzt dieselben Guard-Bedingungen wie das Award-Statement; Worker übergibt die tatsächliche Moderator-Profil-ID, damit eigene Funde als nicht bonusfähig angezeigt werden. Damit bleibt PR #9 der geprüfte Konsolidierungspfad für die Änderungen aus #6–#8; ältere PRs sind bis zu erfolgreicher CI und Review als potenziell superseded zu behandeln, nicht automatisch zu schließen. Der zugehörige Node-Testlauf [#48831887163](https://github.com/mouzzlii/ALL-SCAN/actions/runs/48831887163) für den aktuellen Head endete mit `failure`, jedoch ohne gestarteten Jobschritt: Job `150148196084`, leere Step-Liste und Logabruf `BlobNotFound`. Der Push-Lauf [#48831878852](https://github.com/mouzzlii/ALL-SCAN/actions/runs/48831878852) zeigte dasselbe Runner-Muster. **Es wurden keine `npm test`-Tests ausgeführt; die Testergänzungen sind im Quellcode, aber nicht CI-verifiziert.** Das ALL-SCAN-Repository ist privat. Dasselbe Runner-Muster wurde am 11.12. auch im privaten Dad-Spiel beobachtet; die genaue Ursache ist weiterhin unbekannt und kann ohne Run-Annotationen bzw. Konto-/Repository-Billing- und Actions-Policy-Einsicht nicht zwischen Nutzungslimit, Richtlinie und GitHub-Runner-Orchestrierung unterschieden werden. **Status: konsolidierter Quellstand und ergänzte Regressionen vorhanden; CI blockiert vor Teststart.**

- **KI-Council und Koordination:** Für diesen Read-back wurde kein Claude-/Meta-/Llama-Live-Aufruf ausgeführt; eine verfügbare kostenlose, autorisierte Providerverbindung war nicht nachgewiesen. Die lesend geprüfte Vercel-Teamtafel `Kreislauf / General` enthielt keine Board-Threads, Tasks oder registrierten Agenten. Kein Vercel-AI-Gateway-Aufruf und keine Zusatzkosten. Dies ist kein unabhängiger Council-Review.

- **Freigabe- und Abgrenzungsstatus:** Kein PR wurde gemergt, kein Release erstellt und kein Deployment ausgelöst. Die genannten Artefakte sind Testbuilds, keine Produktionsfreigaben. Nicht erneut geprüfte Projekte wie KREISLAUF-Plattform, SCAN-PROFIT, CHRONOS, INSERAT-PROFI AI, Jobplattform AT und weitere Portfolioeinträge behalten ihren letzten datierten Status; dieser Nachtrag bestätigt keine aktuelle Funktions- oder Produktionsreife dieser Projekte.

## Aktualitätsnachtrag – Read-back vom 10.12.2026

Dieser Nachtrag hat Vorrang vor den datierten älteren Statusangaben weiter unten. Die Detailhistorie bleibt erhalten und wird nicht stillschweigend umgeschrieben.

- **Globale Arbeitsverfassung:** MAINPROMPT 3.1.3, Stand 10.12.2026, ist die aktive kanonische Version in `mouzzlii/KI-Arbeitsplatz/docs/MAINPROMPT.md`. Sie ersetzt die zuvor hier genannte Version 3.1.0. Kosten-, Sicherheits-, Berechtigungs- und Wahrheitsregeln bleiben maßgeblich.
- **Erfahrungs- und Qualitätsprotokoll:** Das projektübergreifende Protokoll [QUALITY-LESSONS-PLAYBOOK.md](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/QUALITY-LESSONS-PLAYBOOK.md) dokumentiert bewährte/gescheiterte Ansätze, Evidenzstufen sowie visuelle und technische Qualitätsprüfungen. Projektspezifische Erkenntnisse gehören ergänzend in die jeweilige Projektbaseline.
- **TRAKUNA – aktueller Entwicklungsstrang (Read-back 10.12.2026, 06:22 UTC):** Kanonisches Repository bleibt [mouzzlii/Pakete-Scanner](https://github.com/mouzzlii/Pakete-Scanner). Aktueller Testbuild ist Beta 3.3.0-beta.6 / VersionCode 44 in Draft-PR [#56](https://github.com/mouzzlii/Pakete-Scanner/pull/56), Head `57f496f473d53b36f37a20a739dd8b021a35457e`, Base Beta-5-PR #55 Head `b7295c91c294fbf38c2c51c5b3113452233eab4a`. PR #56 ist offen, Draft, ungemergt und mergeable. PR #55 bleibt offen/Draft und ungemergt; PR #52 wurde nach vollständiger Übernahme in PR #55 geschlossen, ausdrücklich ohne Merge. PR #51, #50 und #48 bleiben offene Drafts in der zugrunde liegenden Beta-Kette. Kein Merge nach `main`.
- **TRAKUNA – Beta 5 / verifizierter Build:** CI-Lauf [48477185410](https://github.com/mouzzlii/Pakete-Scanner/actions/runs/48477185410) vollständig erfolgreich: KVM-Setup, zehn Android-Emulator-Instrumentierungstests, Unit-Tests, Android-Lint, APK-Build, Vault-Konfiguration, APK-Identität und Artefakt-Upload. Artifact ID `16369267386`, ZIP `TRAKUNA-Beta-3.3.0-beta.5.zip`, SHA-256 `ff1315ab269f3ada9366655fa14db7119528fab45012bf1decbc3b3a168d28f8`; APK `app-debug.apk`, 10,336,874 Bytes, SHA-256 `c599a6e610e630e5c9477f505f651047568f3d10ca91c74dbc9dbf8bcf1b5efd`. Identität: Package `at.trakuna.beta`, VersionCode 43, VersionName `3.3.0-beta.5`, Label `TRAKUNA Beta`. GitHub-Artefakt läuft am 09.01.2027 ab.
- **TRAKUNA – Beta 5 Funktionen:** AES-256-GCM-verschlüsselter lokaler Vault mit fail-closed Migration; persistente, append-only Partner-Warteschlange mit reihenfolgestabilen, monotonen Zustandsübergängen; bestehende Einträge können nicht gelöscht, umsortiert oder zurückgesetzt werden; einzeln und nur auf Tastendruck kopierte Sendungsnummern; optionaler fortlaufender Scan-Modus; automatische lokale Speicherung nur bei ausdrücklich validierten Parserpfaden (DPD Code 128, GLS Code 128/Austrian Primary2D, Hermes-2D mit eindeutigem Kontext); generische UPS-/DHL-/FedEx-Vorschläge, nicht kontextualisierte Hermes-IDs, manuelle/mehrdeutige Fälle bleiben in Prüfung. Keine automatische Buchung, Partner-SSO/Login-Automation oder Hintergrund-Clipboard-Aktion.
- **TRAKUNA – Beta 6 / P1 CI-verifiziert:** Draft-PR #56 implementiert filterbewusste Auswahl nur sichtbarer Sendungen, Ein-Klick-Auswahl je Paketdienst, Sperre bereits wartender Sendungen gegen erneute Auswahl, automatisches Leeren der Auswahl nach Einreihen sowie einmaliges Portalöffnen pro Anbieter und App-Sitzung (weitere Nummern nur kopieren, explizites erneutes Öffnen bleibt möglich). Vier Unit-Tests für Auswahlregeln ergänzt. GitHub Actions-Lauf [48478832818](https://github.com/mouzzlii/Pakete-Scanner/actions/runs/48478832818) auf exakt diesem Head vollständig erfolgreich: zehn Android-Instrumentierungstests, Unit-Tests, Android-Lint, APK-Build, Vault-Konfiguration, APK-Identität und Artefakt-Upload. Artifact ID `16370336063`, ZIP-SHA-256 `df55ec4b4d3644d31d60b9cadcffb68048b71e77894c1092fdcc0f4664639c85`; enthaltene APK `app-debug.apk`, 10,353,262 Bytes, SHA-256 `69f72da573bfe020140a65b5778523831f9cecf5ae20d98a1015cb81dad0766d`, Package `at.trakuna.beta`, VersionCode 44. Artefaktablauf 09.01.2027, 05:27 UTC. Physischer Pixel-10-Pro-, Shopdrucker- und Partnerportaltest bleibt ausstehend.
- **TRAKUNA – offene Grenzen:** Android-Supabase-Client, echte Anmeldung/Shop-Onboarding, Rollenprüfung und Mehrgeräte-Synchronisierung sind nicht implementiert. Es gibt keinen verifizierten Partner-Bestätigungsadapter; übergebene Sendungen bleiben deshalb offen. Partner-SSO bleibt von offizieller Anbieterfreigabe abhängig. Der Vault-Schlüssel ist gerätegebunden; verschlüsselter Export/Restore fehlt. Keine Produktivdatenänderung, kein Merge nach `main`, keine Veröffentlichung.
- **TRAKUNA – offene Folgearbeiten:** [Issue #47](https://github.com/mouzzlii/Pakete-Scanner/issues/47) für Android-Auth/Rollen/Mehrgeräte-Sync (nach Abgleich der Supabase-Migrationshistorie); [Issue #53](https://github.com/mouzzlii/Pakete-Scanner/issues/53) für verifizierte Carrier-Bestätigungen; [Issue #54](https://github.com/mouzzlii/Pakete-Scanner/issues/54) für den Schnellarbeitsplatz. P0 (sicherer fortlaufender Scan und persistente Partnerwarteschlange) und P1 (filterbewusste Stapelauswahl und Portalfolge) sind in Beta 5/6 CI-verifiziert. P2 bleibt offen: Read-back zeigt aktuell nur ein aktives importiertes Hersteller-PDF; ein neuer Import ersetzt und löscht das vorherige. Die Druckauswahl kann mehrere Sendungen protokollieren, übergibt aber ein einziges PDF ohne Seitenzahl-/Sendungszahlprüfung oder eindeutige PDF-zu-Sendung-Zuordnung. P2 muss zuerst eine sichere Original-PDF-Zuordnung, verlustfreie Archivierung/Wiederholungsdruck und Schichtübergabe spezifizieren. P3 (lokale Vorher-/Nachher-Zeitmessung) bleibt offen.
- **KI-Council:** Für diese TRAKUNA-Änderung wurde kein externer Claude-/Meta-/Llama-Aufruf ausgeführt. Es wird keine unabhängige externe KI-Prüfung behauptet. Zusatzbudget bleibt 0 EUR.

## 1. Rolle dieser Projektbaseline und Abgrenzung zum MAINPROMPT

Die globale Arbeits- und Projektverfassung ist ausschließlich **MAINPROMPT 4.0.1** im privaten Repository [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz), Datei `docs/MAINPROMPT.md`. Sie regelt chatübergreifend Arbeitsweise, Autonomie, Recherche, KI-Council, Kosten, Sicherheit, GitHub-Schutz, evidenzbasiertes Erfahrungslernen, visuelle Qualität und Ergebnislieferung.

Diese Datei ist dagegen die **KREISLAUF-Projekt- und Portfolio-Baseline**. Sie dokumentiert bestätigte Projektentscheidungen, Repository-Zuordnungen, Abhängigkeiten, Statusnachweise und offene Punkte. Sie ist keine zweite globale Arbeitsverfassung und überschreibt den MAINPROMPT nicht.

Die DOUBLEYOU-Governance und das ergänzende Technologie-/Innovationsregister liegen im privaten Repository [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz) unter `docs/DOUBLEYOU/`. Diese Baseline bleibt die KREISLAUF-spezifische Status- und Entscheidungsquelle. Der aktuelle cross-project Status und die Such-/Herkunftsdokumentation liegen ergänzend im zentralen KI-Arbeitsplatz-Index; der App-Katalog ist die maschinenlesbare Anwendungssicht.

Für Arbeiten an KREISLAUF gilt:
- Diese Baseline und anschließend die jeweils betroffenen KREISLAUF-Spezifikationen, Aufgaben, Issues/PRs und tatsächlichen Quellstände prüfen.
- Neueste ausdrücklich bestätigte Nutzerentscheidung für KREISLAUF verwenden; ältere Entscheidungen nur als gekennzeichnete Historie behalten.
- KREISLAUF, Menschheitsfamilie und andere Projekte trotz möglicher fachlicher Verbindung mit getrennten Daten-/Berechtigungsgrenzen behandeln.
- Produktanforderungen, Vorschläge, vorhandene Implementierung, automatisierte Tests, externe Prüfungen und Produktionsfreigaben strikt auseinanderhalten.
- Keine Projektfunktion, Anbieterintegration, KI-Antwort, Datenbankverbindung oder Geräteprüfung ohne tatsächlichen Nachweis als vorhanden bezeichnen.

## Aktualitätsnachtrag – Read-back vom 07.12.2026

Dieser Abschnitt hat Vorrang vor älteren, datierten Statusangaben weiter unten. Die Detailhistorie bleibt zur Recherche erhalten und wird nicht stillschweigend umgeschrieben.

- **Globale Arbeitsverfassung:** MAINPROMPT 3.0.8, 05.12.2026, in `mouzzlii/KI-Arbeitsplatz/docs/MAINPROMPT.md`. Frühere Hinweise auf MAINPROMPT 3.0.5 oder 3.0.6 in älteren Abschnitten sind historische Versionen, nicht die aktuelle Regelquelle.
- **KREISLAUF / Menschheitsfamilie:** ein gemeinsames Produkt; KREISLAUF ist der kanonische Produkt-/Repository-Anker, Menschheitsfamilie die soziale Community-Ebene, Yspertal/B36 der Pilot. Der Dokumentations-Draft [PR #65](https://github.com/mouzzlii/Kreislauf/pull/65) ist offen/Draft/ungemergt. Die Plattform bleibt Demo-/Entwicklungsstand, keine öffentliche Produktionsfreigabe.
- **UNDERGROUND SCOOTER RACING:** eigenständiges Spielmodul im selben Repository unter `apps/underground-scooter-racing-android` und `public/underground-scooter-racing`; nicht mit Marktplatz-/Punktefunktionen von KREISLAUF zusammenlegen. Android-Draft [PR #69](https://github.com/mouzzlii/Kreislauf/pull/69), Browser-Draft [PR #72](https://github.com/mouzzlii/Kreislauf/pull/72); Android-/Pages-/Web-Paritäts-CI vom 06.12. erfolgreich. Der Pixel-10-Pro-Praxistest bleibt offen.
- **TRAKUNA:** die aktuelle Entwicklungsrichtung ist TRAKUNA 3.0 Clean Start in [Pakete-Scanner PR #44](https://github.com/mouzzlii/Pakete-Scanner/pull/44), nicht mehr PR #30 als aktiver Testbuild. Korrigierter Head `a7ae645ecf8a19b70bfcf6c6f0d521969ea966d3`; Actions [#47774749552](https://github.com/mouzzlii/Pakete-Scanner/actions/runs/47774749552) vollständig erfolgreich: Unit-Tests, Lint, Debug-APK, APK-Prüfung und 6 Emulator-Keystore-Tests. Der reale Shop-/Pixel-Gerätetest und Drucker-/Carrier-Abnahme bleiben offen. Frühere PRs #18/#19/#29/#41/#42/#43 sind Funktions-/Integrationsreferenzen, nicht automatisch integrierte Features.
- **KI-Council:** kein Live-Council-Lauf behauptet. Die alte Relay-Schutzänderung [PR #62](https://github.com/mouzzlii/Kreislauf/pull/62) ist offen/Draft; main-Workflows zeigten am 06.12. `skipped`. Kostenfreigabe bleibt 0 EUR; keine Provideraufrufe ohne Freigabe und harte Kostenkontrolle.
- **Gemeinsame Handelsdaten:** die drei Apps ALL-SCAN, SCAN-PROFIT und INSERAT-PROFI AI bleiben eigenständig. Der neue [Produktdaten- und Übergabevertrag v0.1](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/DOUBLEYOU/PRODUCT-DATA-INTEROP-CONTRACT-v0.1.md) ist eine Dokumentationsspezifikation, keine implementierte App-Verbindung.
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

### TRAKUNA 2.0 – Scan, Bestätigung, Partnerübergabe und Etikettendruck

**Aktiver Android-Testbuild**
- Aktuelles Android-Testbuild-Repository: [mouzzlii/Pakete-Scanner](https://github.com/mouzzlii/Pakete-Scanner).
- [PR #30 – Google Code Scanner und sichere Paketdienst-Erkennung](https://github.com/mouzzlii/Pakete-Scanner/pull/30), Branch `feat/trakuna-camerax-multi-scan-2026-12-01`, aktueller Head `6147616ea51cce2de821429d02313685c094730d`; Draft, offen, nicht gemergt.
- PR #30 basiert auf [PR #29 – Druckereinrichtung](https://github.com/mouzzlii/Pakete-Scanner/pull/29), Branch `feat/trakuna-printer-setup-integration-2026-12-01`; auch PR #29 ist Draft und nicht gemergt. Die PR-Kette darf nicht ungeprüft direkt nach `main` übernommen werden.
- Die ältere Android-Codebasis [mouzzlii/Fuck](https://github.com/mouzzlii/Fuck) mit PR #38 und das [multi-carrier-gateway](https://github.com/mouzzlii/multi-carrier-gateway) mit PR #9 bleiben getrennte Vorarbeiten/Architekturkandidaten. Sie sind nicht automatisch die aktive Testbuild-Quelle und dürfen erst nach geprüftem Code-/Datenabgleich zusammengeführt oder abgelöst werden.
- `main` ist unverändert; keine Produktionsfreigabe und kein Live-Portalbetrieb.

**Produkt- und Bedienentscheidungen**
- Sichtbare Produktlinie: **TRAKUNA 2.0**. Der Android-Testbuild trägt zusätzlich die Kennzeichnung **V4 TEST ONLY**; `versionName=2.0`, `versionCode=39`, Debug-Paketkennung `at.trakuna.app.test` (Produktiv-Basis `at.trakuna.app`).
- Google Code Scanner aus Google Play-Diensten; manuelle Eingabe bleibt Fallback. Jeder Scan wird zuerst geprüft; im V4-Testbuild wird erst nach ausdrücklicher Bestätigung lokal übernommen.
- Optionales Etikettenfoto: ML Kit erkennt mehrere Barcodes lokal; alle erkannten Codes werden nacheinander einzeln geprüft. Bestätigung speichert nur den gerade geprüften Code; Duplikate werden übersprungen. Abbruch/ungültige Kandidaten verwerfen die restliche Warteschlange; Foto- und Kamerascan können nicht parallel gestartet werden.
- Carrier-Erkennung darf nur bei eindeutig belegtem Muster automatisch vorgeschlagen werden. Mehrdeutige Kennungen bleiben offen und müssen manuell bestätigt werden. GLS-ShipIT-IDs können alphanumerisch sein; GLS-TrackID und ParcelNumber sind getrennte Kennungen.
- Produktionsziel: ausschließlich die passenden **Geschäftskundenportale** der Paketdienste verwenden, niemals private Endkundenseiten. Eine automatische Übergabe darf erst erfolgen, wenn der Paketdienst zu 100 % zugeordnet ist. Der V4-Testbuild öffnet keine echten Portale und übermittelt keine Sendungsdaten.
- Keine eigene Versandbuchung, kein Labelkauf, keine Labelerstellung und keine nicht dokumentierte Portalautomatisierung durch TRAKUNA.
- Kein Live-Sendungsverfolgungsdienst. Eine lokale Suche nach Sendungsnummer und dem Status „im Lager“ ist davon getrennt und bleibt zulässig.
- Ein optionales lokales Paketlager für **angenommene Sendungen** ist akzeptiert; es ist keine allgemeine Warenwirtschaft. Gewünschte Sortierung: zuerst Einlieferungsdatum, danach Nachname alphabetisch.
- Druckziel: genau ein ausgewählter, modellunabhängiger Drucker; WLAN und Bluetooth sind gefordert, kein bestimmtes Modell. Die konkrete Druckarchitektur ist noch nicht durch den Nutzer festgelegt und muss reale Geräte-/Treiberkompatibilität nachweisen.

**V4 TEST ONLY – technische Sperren**
- Keine echten Geschäftskundenportale, keine Paketdienst-API-Aufrufe, Buchungen oder Labelkäufe; keine beabsichtigte Übertragung von Sendungsdaten an Paketdienste.
- Etiketten können lokal importiert und geprüft werden; Druckabläufe sind reine Simulation mit PASS/FAIL/UNKNOWN.
- Keine Druckersuche, keine IPP/IPPS-Abfrage, keine Bluetooth-Verbindung und kein echter Druckauftrag. Das Quellmanifest deklariert keine eigenen Netzwerk-/Bluetooth-Rechte; die zusammengeführte APK enthält jedoch `INTERNET` und `ACCESS_NETWORK_STATE` aus der Google-Code-Scanner-Bibliothek und ist daher nicht garantiert offline. Keine Kamera-, Bluetooth- oder WLAN-Scan-Berechtigung.
- Unreferenzierte IPP-/Drucker-Klassen aus dem Draft-Basiszweig PR #29 verbleiben im Quellbaum, sind aber nicht in den V4-Testfluss eingebunden. Vor einem späteren Produktiv-Merge müssen sie separat geprüft und ausdrücklich freigegeben oder entfernt werden.
- Testbuild-Kennung und Berechtigungs-/Druckersperre werden im GitHub-Workflow automatisch geprüft.
- Keine echten Kundendaten oder produktiven Zugangsdaten für den Paketshop-Test verwenden; bis zur Freigabe nur synthetische bzw. ausdrücklich anonymisierte Testdaten.

**Status und nächste Abnahmen**
- [CI-Lauf](https://github.com/mouzzlii/Pakete-Scanner/actions/runs/46840906832) für Head `6147616ea51cce2de821429d02313685c094730d` erfolgreich: `testDebugUnitTest`, `lintDebug`, `assembleDebug`, effektive APK-Berechtigungsprüfung und Artefakt-Upload bestanden. Artefakt `TRAKUNA-2.0-APK` (20.154.214 Bytes ZIP; APK 32.465.458 Bytes) verfügbar bis 02.03.2027; APK-SHA-256 `f1d45325cb6073c4ebde18df604ed56dfc3146a92bd8115b4ae73e2f475bd8da`.
- Echte GLS-, Hermes- und DPD-Beispiele, Android-/Pixel-Praxistest, Offlineverhalten und Bedienbarkeit bleiben offen.
- WLAN-/Bluetooth-Druckarchitektur, ein aktiver Drucker, korrekte Labelgrößen und physischer Ausdruck bleiben Produktivabnahmen; PR #29s direkte IPP/IPPS-Lösung ist ein nicht gemergter technischer Vorschlag und kein bestätigter Nutzerentscheid.
- Vor einer späteren Produktivfreigabe PR-Kette auflösen, echte Partnerwege verifizieren und alle Testmodus-Sperren bewusst und separat freigeben.

### KREISLAUF – regionales Tauschsystem Yspertal / B36

**Repository:** [mouzzlii/Kreislauf](https://github.com/mouzzlii/Kreislauf)

**Bestätigtes Ziel**
Ein regionales Kreislauf-, Tausch- und Hilfesystem für Menschen, Vereine, Schulen und Betriebe im Yspertal und entlang der B36. Waldgrün/Naturfarben, hochwertige mobile Bedienung und die W-Signatur in Gold/Waldgrün.

**Bestätigte Funktions- und Produktanforderungen**
- Marktplatz mit getrennten Bereichen für Gesuche („Ich suche“) und Angebote („Ich biete“) sowie einer Ansicht für Angebote in der Nähe.
- Inserat öffnet eine Produktdetailseite; dort soll ein gut sichtbarer Weg zu weiteren Inseraten desselben Anbieters vorhanden sein.
- Produktfoto in der Inseratvorschau.
- Beim Erstellen eines Inserats Foto- und Kurzvideoauswahl mit den vorgesehenen Begrenzungen: entweder 1 × 60 Sekunden, 2 × 30 Sekunden oder 4 × bis zu 20 Sekunden.
- Nachrichten sind mit Inseraten, Tauschanfragen, Angeboten und dem zugehörigen Tauschvorgang verbunden; eingehende Angebote lösen passende Nachrichten aus.
- Direkter Tausch, Tausch gegen Punkte und kombinierte Angebote.
- Gemeinschaftsfonds und Inflationsschutz sind Teil der gewünschten Punktearchitektur. Die konkrete endgültige Berechnungsregel muss getrennt von vorhandenen Codewerten dokumentiert werden.
- Das Element „3 Punkte 1 Ort“ soll als Koordinations-/Gemeinschaftselement wieder enthalten sein.
- Treuhand, Moderation, Profile, mobile Bedienung und Admin gehören zum Funktionsumfang.
- Keine Nutzer-zu-Nutzer-Geldtransfers. Punkte sind internes Gemeinschaftsguthaben, kein Geld und nicht auszahlbar.
- Die frühere Produktentscheidung bevorzugt zunächst eine Demo/Testversion; bestehende Supabase-Projekte werden nicht als bereits angebunden ausgegeben.

**Aktueller Repository-Abgleich**
- main-README beschreibt eine Demo-/Entwicklungsbasis, Waldgrün-Oberfläche, Marktplatz, Karma-Ledger, Profile, Tauschabläufe und Nachrichten.
- Treuhand-/Sharing-Demo mit Community-Abstimmungen ist laut README weiterhin in einem getrennten Preview-Branch und nicht als Main-/Produktionsfunktion abzunehmen.
- App-Code verwendet aktuell PGlite oder Neon/Postgres über DATABASE_URL; Supabase ist nicht automatisch verbunden.
- Authentifizierungslose Demo darf nicht öffentlich betrieben werden.
- Die oben aufgeführten neueren Medien-, Detailseiten- und Punkteanforderungen sind bestätigte Produktanforderungen; ihre vollständige Umsetzung ist nicht aus dem README allein nachgewiesen.

### MENSCHHEITSFAMILIE – „Der Tausch verbindet uns“

**Projektstatus:** eigenständige Community-/Gesellschaftsebene mit konzeptioneller Verbindung zu KREISLAUF; Daten- und Berechtigungsgrenzen bleiben getrennt.

**Bestätigte Leitlinien**
- Slogan: „Der Tausch verbindet uns“.
- „Keine Werbung. Kein Geld. Nur echte Verbindungen.“
- Geldloser Austausch von Gütern, Dienstleistungen, Punkten, B2B-Leistungen, Bürger-/Hilfsaufgaben und Offline-QR-Märkten.
- Gemeinschaftspunkte, Community-Fonds, Anti-Inflations-/Anti-Deflationsmechanismen und gemeinnützige Aufgaben als mögliche Verteilungswege.
- Keine Werbung und keine Nutzergebühren als Leitlinie; Finanzierungsideen über freiwillige Sponsoren-/Partnerbeiträge sind Konzept, nicht als gesicherte Finanzierung ausgeben.
- Moderation und Treuhand müssen transparent, nachvollziehbar und gegen Interessenkonflikte geschützt sein.

**Repository-Hinweis:** mouzzlii/Gemeinwohl enthält laut aktuellem Root-Inventar derzeit ein ZIP-Artefakt und einen Rechtehinweis, aber keinen aus dem Root-README verifizierbaren vollständigen Quellbaum. Deshalb keine aktive Plattformimplementierung behaupten.

### SCAN-PROFIT – Reseller-Cockpit

**Repository:** [mouzzlii/SCAN-PROFIT](https://github.com/mouzzlii/SCAN-PROFIT)

**Bestätigtes Ziel**
Eigenständiges, deutschsprachiges und Österreich-fokussiertes mobiles Reseller-Cockpit. SCAN-PROFIT bleibt unabhängig von INSERAT-PROFI AI; keine Laufzeitabhängigkeit und keine gemeinsame Datenbank.

**Dokumentierter Umfang**
Barcode-/Produkteingabe, Einkaufskalkulation, Bestand, Käufe/Verkäufe, Gewinn-/Lageranalyse, Suchradar, JSON-Backup und CSV-Export. Local-first ohne Benutzerkonto und ohne Cloud-Synchronisierung.

**Nachweisbarer Stand**
- Repository-README führt Version 2.0.66.
- Release-Verifikation vom 25.11.2026 dokumentiert 155/155 Tests, statischen Build und Smoke-Test als bestanden.
- Production-Deployment wurde für Commit a40045f168289c3a43e13c90935a5150fc41010b als Vercel READY dokumentiert.
- Direkter unabhängiger Abruf der aktuellen Production-Ressourcen/HTTP-Header sowie Android-Praxis- und Live-Schnittstellentests waren laut Release-Dokument noch offen.
- Ein erwähntes 2.0.67-Quellpaket darf ohne tatsächlich vorliegendes und geprüftes Archiv nicht als vorhandener Release ausgegeben werden.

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

**Repository:** [mouzzlii/CHRONOS](https://github.com/mouzzlii/CHRONOS)

**Abgrenzung:** CHRONOS (Fotoarchiv) ist nicht dasselbe Projekt wie KRONOS 01.

**Dokumentierter Stand**
- Lokaler Fotoarchiv-Prototyp, Milestone 0.5.
- Desktop- und Android-Anwendung arbeiten getrennt und lokal; keine Synchronisierung.
- Read-only-Scan, SHA-256-Duplikate, EXIF-/Metadaten, lokale Vorschaubilder, vorsichtige Ähnlichkeitskandidaten, Tages-Zeitleiste und heuristische Ereignisvorschläge.
- Originalfotos werden nicht verändert oder gelöscht.
- Lokale API ist nur für Loopback vorgesehen; keine Authentifizierung/TLS für Mehrbenutzerbetrieb.
- Desktop-Backup enthält Indexdaten und Vorschaubilder, keine Originalfotos. main verwendet weiterhin das unverschlüsselte Legacy-ZIP-Format. Draft-PR [#62](https://github.com/mouzzlii/CHRONOS/pull/62) ergänzt optionale AES-256-GCM-Backups, Restore-Härtung (Windows-Gerätenamen, nachgestellte Punkte/Leerzeichen und normalisierte Pfadkollisionen) sowie eine Fail-closed-Sperre an fünf Windows-Backup-/Restore-Einstiegspunkten. Aktueller PR-Head `dbbd9cddf548be29385187cca1c846948439d849` (zusätzlich unveränderliche GitHub-Action-Pins; keine Änderung der Laufzeitlogik). CI-Runs [46032122163](https://github.com/mouzzlii/CHRONOS/actions/runs/46032122163) und [46032132987](https://github.com/mouzzlii/CHRONOS/actions/runs/46032132987) endeten für alle vier Jobs (Python 3.11/3.12/3.13 und Windows-Gate) vor dem ersten Schritt (`steps=[]`); keine Tests wurden ausgeführt und kein Codefehler ist damit belegt. Explizite Windows-DACL-Erstellung und Read-back-Verifikation fehlen weiterhin; Windows-Backup/Restore bleibt gesperrt. Kein erfolgreicher Testnachweis für den aktuellen Head.
- Python-CI und Android-/Robolectric-Prüfungen sind in der Statusdokumentation belegt. Echte Android-Geräte-, Prozessabbruch-, Backup-/Restore- und Großbibliothekstests bleiben offen.
- Gesichtserkennung ist nicht enthalten und darf nicht ohne ausdrückliche Einwilligung sowie Datenschutz-/Rechtsprüfung ergänzt werden.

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
**Repository:** [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz)

**Bestätigtes Ziel**
Bestehendes Projekt „KI-Arbeitsplatz – Meisterwerk Edition v1.0.0“ fortführen statt doppelt entwickeln. Android-Smartphone ist die maßgebliche Nutzerplattform; ursprüngliche Windows-Annahmen sind nicht mehr passend. Vorgesehen sind zentrale Auftragsverwaltung, Projektkoordination, sichere GitHub-Arbeit, Tests/Fehlerprotokolle und Wiederherstellung.

**Tatsächlicher GitHub-Stand (erneut geprüft am 27.11.2026)**
- Repository-Root enthält das unveränderte Originalarchiv `KI-Arbeitsplatz-Meisterwerk-v1.0.0.zip`, `README.md`, `app/`, `docs/`, `src/windows/` und GitHub-Workflowdateien.
- Das ZIP wurde laut Repository-Audit vollständig inventarisiert; zehn Textdateien wurden extrahiert und gelesen. Die separat versionierte Windows-Quellfassung enthält ausgewählte Sicherheitskorrekturen 1.0.1; das Originalarchiv v1.0.0 blieb unverändert. Windows-Laufzeittests und ein neues Installationspaket sind nicht nachgewiesen.
- Unter `app/` liegt ein statischer Android-PWA-Prototyp mit Projektkatalog, Service Worker und dokumentiertem Testplan. Browser-/Android-Installation, Offlineverhalten und End-to-End-Betrieb sind noch nicht als erfolgreich abgenommen.
- Die Windows-Quellfassung ist eine lokale PowerShell-/CMD-Anwendung, keine autonome Agentenplattform und kein Council.
- `docs/COUNCIL-INTEGRATION-BOUNDARY.md` beschreibt die getrennte Zielarchitektur. PR #12 im Repository `mouzzlii/KI-Arbeitsplatz` ergänzt auf `feat/offline-council-workbench` einen lokalen PWA-Council-Testplatz mit synthetischen Mock-Rollen, strikter Schema-Prüfung, JSON-Export/Import und festem Kostenlimit 0 EUR. Der PR ist Draft/offen und nicht in `main`; keine produktive Council-Engine, echten Provider-Aufrufe oder unabhängigen Modellreviews behaupten.
- Der GitHub-Actions-Runner ist weiterhin ein nachgewiesener Blocker: Der PR-Workflow `pwa-council-tests.yml` und ein erneuter Job-Retry scheiterten am 27.11.2026 jeweils vor dem ersten Schritt; der Retry lieferte `steps=[]` und keine Job-Logs. Ein neuer Workflow-Lauf für den zuletzt aktualisierten PR-Head wurde bei der Commit-Abfrage nicht zurückgegeben. Eine isolierte lokale Node-Prüfung der Engine-Logik/Modulsyntax anhand der implementierten Quellfassung war zuvor erfolgreich; das ersetzt keinen Lauf des vollständigen Repository-Testpakets. Browser-/Android-Tests bleiben offen.
- PR #12 wurde nach Quellprüfung zusätzlich gehärtet: JSON-Download-URLs werden verzögert widerrufen, importierte Mock-Ergebnisse weisen doppelte Rollen zurück; Änderungen sind im PR-Branch dokumentiert und per GitHub-Readback bestätigt; aktueller PR-Head nach Dokumentations-Readback: `6a6d193387bc43706c87e6a757f5775bb75ce7ed` (41 Commits, 10 geänderte Dateien). Die zusätzlichen Härtungen sind noch nicht durch CI ausgeführt.
- Vercel-Readback bestätigt eine READY-Preview `https://ki-arbeitsplatz-test-ef8cdwbc3-kreislauf.vercel.app` für den aktuellen ausgelieferten Runtime-Code-Commit `8e6303e6b6248adcb133698e8f76b4559faaab61` (Deployment `dpl_92NQ16RkMQnZpGAMTjBvZ4uEMJyz`). Vier spätere PR-Commits betreffen nur Test-/Dokumentationsdateien; ausgelieferte Runtime-Dateien sind unverändert. Die Preview bleibt SSO-geschützt. Browser-/Android-Abnahme ist weiterhin nicht erfolgt. Der Vercel-Statuscheck auf dem neuesten PR-Head meldet wegen des kostenlosen Build-/Deployment-Limits `failure`; keine weiteren Deployments auslösen.
- Bei adversarialer Quellprüfung wurde ein UI-Zustandsfehler behoben: alte Mock-Ergebnisse und Exportaktionen werden vor neuen Aufträgen/Imports zurückgesetzt, damit fehlgeschlagene Vorgänge keine veralteten Resultate als aktuell anzeigen. Regressionstest und Testplan ergänzt; per GitHub-Readback bestätigt, CI aber nicht ausgeführt.
- GitHub-Actions-Lauf #9 (`45941851994`) scheiterte erneut vor dem ersten Schritt; Job `140317713053` meldet `steps=[]`, keine Logs und keinen Runner. Vercel-Statuscheck meldet `failure` wegen `build-rate-limit`; aktuelle Preview-Bereitstellung ist nicht nachgewiesen.
- Die exakt aus GitHub abgerufene Council-Engine wurde separat in einer isolierten V8-Laufzeit geprüft: zunächst 14/14, nach zusätzlicher Fixture-Integritätsprüfung 18/18 gezielte Engine-/Quellprüfungen bestanden. Dies ersetzt weder den vollständigen Repository-Node-Testlauf noch Browser-/Android-Tests.
- PR #12 bleibt Draft/offen. Keine PR-Reviews eingegangen. Keine parallele Agentenbasis aufbauen: vorhandene Windows-Quelle, PWA und Council-Architektur getrennt weiterprüfen und gezielt integrieren.

### Weitere Konzept- und Forschungsprojekte

Die folgenden Projekte wurden in Chats besprochen. Sie werden als eigene Projektstränge geführt, aber nicht mit unbelegten Implementierungs- oder Testständen versehen. Technische Erfindungsdetails bleiben aus öffentlichen Portfolio-Dokumenten heraus.

- **KRONOS 01:** eigenständiges Projekt; nicht mit CHRONOS-Fotoarchiv verwechseln. W-Signatur und Gold/Waldgrün als gewünschte Markenfarbwelt berücksichtigen.
- **BIO-MATERIAL-LAB:** eigenständiges Materialforschungs- und Entwicklungsprogramm mit Literatur-/Materialregister und reproduzierbarer Versuchsplanung. Der Library-Stand Forschungsregister v0.4 ist ein Arbeitsentwurf; bis 02.12.2026 wurden keine eigenen Materialversuche durchgeführt. Erfinderrechte, Vertraulichkeit und Schutzrechtsprüfung bleiben verbindlich.
- **RE:SOURCE AUSTRIA:** eigenständiger Konzeptstrang für Rohstoffsammlung, Sortierung, Wiederverwendung und Recycling. Der aktuelle Umfang, eine technische Umsetzung und ein eigenes Repository sind noch nicht verifiziert. Schnittstellen zu KREISLAUF und BIO-MATERIAL-LAB erst nach fachlichem Abgleich festlegen.
- **KREISLAUF ReFlex / VacMail:** Produkt- und Verpackungs-/Schutzkonzepte. Konzeptstand, Materialannahmen und offene Machbarkeit sind von nachgewiesenen Prototypen zu trennen. Keine technische Produktionsreife behaupten.
- **VR-SCENT:** eigenständiger Forschungs-/Produktstrang; modulare Erweiterbarkeit und Betrieb mit VR oder Steuerungs-App sind bestätigte Richtungen. Speicherung und konkrete technische Umsetzung bleiben Prüfaufgaben.
- **KREISLAUF AIRLESS:** langfristiger Forschungsstrang; Kosten-Nutzen, Rollwiderstand und Lebensdauer vor Prototypenbau prüfen.
- **Implosionsmotor:** langfristiger, paralleler Forschungsstrang; zunächst Theorie, technische Plausibilität und wirtschaftliche Bewertung, keine vorschnellen Prototypen.
- **Weitere Repositories/Projekte:** Pakete, Pakete-neu, Paketescanner, ShopScannerNeu, Pakete-Scanner, book-your-cook, Lara_Quiz und logo-M-glichkeiten- sind im GitHub-Konto vorhanden. Wo die Chat-Zuordnung oder der aktuelle fachliche Auftrag nicht eindeutig belegt ist, keine Projektziele erfinden oder Änderungen vornehmen. Das Logo-Repository ist die verbindliche Quelle der W-Signatur.

## 3. Gemeinsames Branding

**DOUBLEYOU** ist das gemeinsame organisatorische Dach für die Projekte, Erfindungen, Forschungsprogramme, Dienstleistungen und Kreativvorhaben. Diese organisatorische Festlegung behauptet keine bereits gegründete juristische Person oder eingetragene Marke. Die **W-Signatur** bleibt die bestehende visuelle Dachidentität; **W-PHONE** bleibt die Technologie- und Bedienvision. KI-Arbeitsplatz/KI-Council ist die interne Entwicklungs- und Koordinationsebene. Die fachlichen Projekte behalten ihre eigenen Daten-, Repository- und Releasegrenzen.

Das Repository [logo-M-glichkeiten-](https://github.com/mouzzlii/logo-M-glichkeiten-) enthält die verbindlichen Originaldateien und Regeln:

- W-Dachmarke: Gold auf Waldgrün.
- KREISLAUF: Gold/Waldgrün.
- TRAKUNA und SCAN-PROFIT: blaue Originalvariante für Technologie-/Softwarekontexte.
- Weiße Variante für geeignete dunkle Kontraste.
- Originalmarke niemals neu zeichnen, KI-generieren, umfärben, verzerren, beschneiden oder geometrisch verändern. Nur proportionale Skalierung und freigegebene Originaldateien verwenden.

## 4. KI-Council und externe Dienste

- Gewünschter Arbeitsablauf: ChatGPT koordiniert; Claude, Gemini, Grok und geeignete weitere Anbieter können nach tatsächlicher Verfügbarkeit, Datenregion, Datenschutz, Sicherheit und Kosten eingesetzt werden. Llama bleibt auf öffentliche, synthetische oder anonymisierte Daten beschränkt, solange eine geeignete EU-Datenverarbeitung nicht nachgewiesen ist.
- **Aktiver `main`-Stand:** Der auf `main` integrierte GitHub-Actions-Relay verwendet weiterhin direkte OpenAI Responses API, Anthropic Messages API und wahlweise Meta Muse oder einen separaten Llama-HTTPS-Host. Er verwendet noch nicht die Vercel-Gateway-Aliase; Gemini und Grok sind im aktiven `main`-Relay nicht eingebunden.
- **Gateway-Entwicklung in Draft PR #38:** Der Branch `feature/portfolio-council-routing` enthält den gemeinsamen Vercel-AI-Gateway-Adapter für die fest allowlisteten Aliase `vmc/council-gpt`, `vmc/council-claude`, `vmc/council-gemini` und `vmc/council-grok`, drei unabhängige Erstanalysen und eine GPT-Synthese sowie einen streng read-only Task-Envelope-Adapter.
- **Aktueller CI-Nachweis:** PR-Head `78f83010f08feb7b7434b9fdec351f0f8772a684` (Dokumentations-Commit nach dem geprüften Parser-Code-Head `290a6ef9073573fcdde2083a00e3d98effe72881`); Relay-CI Run [46032713685](https://github.com/mouzzlii/Kreislauf/actions/runs/46032713685) vollständig erfolgreich: Syntax, Task-Envelope (17 Tests), Ledger (6), Source-Context (12), Gateway-Provider-Verträge (4), Parser/Integration (2) und Projekt-/Tagesbudgetchecks. Insgesamt 42 Node-Tests bestanden, 0 fehlgeschlagen. Beide Workflows pinnen `actions/checkout` v7 und `actions/setup-node` v6 auf verifizierte Commit-SHAs. Dies ist ein synthetischer Vertragstest, kein Live-Provider-Aufruf.
- **Public-only-Datenschutzkorrektur auf PR-Branch:** Vor dem Lesen von README, Dateibaum oder Quelltext wird `visibility=public` und `private=false` verlangt. Private, interne und unbekannte Repositorys werden fail-closed abgewiesen; der Primärkontext muss selbst öffentlich sein. Task-Envelopes akzeptieren nur `public`, `synthetic` oder `anonymized`; interne/vertrauliche/personenbezogene/Geheimdaten werden abgewiesen. Freie `/ai-team debate`-Aufträge benötigen ebenfalls direkt nach dem Doppelpunkt `[public]`, `[synthetic]` oder `[anonymized]`; fehlende/andere Klassifikationen werden vor Quellkontextzugriff, Budgetreservierung und Provider-Aufruf gestoppt. Die Prüfungen laufen vor Budgetreservierung und Provider-Aufruf. Das private Repository `mouzzlii/KI-Arbeitsplatz` wird nicht gelesen; der strukturierte Task-Eingang ist für dessen aktuellen Quellstand nicht operativ nutzbar. Diese Korrektur ist nicht in `main` integriert.
- **Harte Aktivierungssperre:** Der PR-Workflow `.github/workflows/ai-team-communication.yml` enthält weiterhin ein explizites `false &&`-Gate. Auch vorhandene Secrets oder `AI_TEAM_BUDGET_CONFIRMED=true` können keinen Modellaufruf auslösen, solange dieses Gate nicht nach Kostenkontrolle und ausdrücklicher Freigabe bewusst entfernt wird.
- **Noch offene Council-Gates:** Antwortmetadaten für tatsächlichen Provider/Modell/Endpoint/Request-ID, ein serverseitig hartes monetäres Kostenlimit und eine echte Peer-Review-Runde nach den unabhängigen Erstanalysen fehlen. Die derzeitige GPT-Synthese allein ist kein vollständiger Peer-Review-Durchlauf.
- **Integrationsstatus:** PR #38 bleibt Draft/offen/ungemergt. Branch ist gegenüber `main` deutlich divergiert; GitHub meldet `mergeable=false`. Ahead-/Behind-Zahlen sind volatil und vor einer kontrollierten Konsolidierung neu zu ermitteln. Vercel-Preview-Check scheiterte wegen `build-rate-limit`. Keine Integration in `main` ohne kontrollierte Konsolidierung und erneute vollständige Prüfung.
- Die fünf Vercel-Aliase `council-claude`, `council-gemini`, `council-gpt`, `council-grok` und `council-llama` sind aktive Konfigurationen; alle fünf wurden mit Zero Data Retention und deaktiviertem Prompt-Training ausgelesen. Nur Claude ist ausdrücklich auf EU-Provider-Routen beschränkt. Für GPT, Gemini und Grok ist keine explizite EU-Inferenzregion festgelegt; Llama hat keine bestätigte EU-Inferenzregion. ZDR/No-Training ist keine EU-Datenresidenz-Garantie.
- Im Vercel-Projekt `collective-intelligence-council` ist `AI_GATEWAY_API_KEY` als Sensitive-Variable für Preview und Development vorhanden, nicht Production. Dieser Schlüssel wird nicht automatisch in GitHub verfügbar. Kein Secret-Wert wurde ausgelesen oder geändert.
- Das Vercel-Projektbudget beträgt 5 USD monatlich und der zuletzt gemeldete Verbrauch 0 USD. Dieses Budget ist ein Soft Cap, keine harte Kostenobergrenze. MAINPROMPT 3.0.5 setzt Zusatzbudget auf 0 EUR und Live-Council AUS. Keine kostenpflichtigen Modellaufrufe ohne ausdrückliche Freigabe und belastbare Kostenkontrolle.
- Ohne echte Provider-Aufrufe keine Claude-/Gemini-/Grok-/Llama-Antworten oder unabhängigen Reviews behaupten. PWA-Mock-/Vertragstests sind keine Council-Inferenz. Keine Secrets oder persönlichen Zugangsdaten im Chat oder in GitHub ablegen.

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

**Geltungsbereich:** Dieser Abschnitt dokumentiert die Council-Zielarchitektur für die Projektfamilie TRAKUNA, SCAN-PROFIT, CHRONOS und KREISLAUF. Globale Council-Arbeitsweise, Sicherheits-, Kosten- und Nachweisregeln stehen ausschließlich im MAINPROMPT 3.0.5.

### Gewünschte Rollen und Zusammenarbeit
- **ChatGPT:** Koordination, Aufgabenzerlegung, Projekt-/Abhängigkeitsmanagement, Synthese und Qualitätskontrolle.
- **Claude:** unabhängige Analyse, alternative Lösungswege und kritische Gegenprüfung, sobald eine echte autorisierte Verbindung besteht.
- **Meta/Muse oder echtes Meta-Llama:** zusätzliche unabhängige Lösungsentwicklung und Red-Team-Prüfung. Meta Muse und Llama sind unterschiedliche Providerwege und dürfen nicht gleichgesetzt werden.
- **Python-KI:** Programmierung, Codeanalyse, Datenanalyse und Tests, sofern eine eigenständige KI-Integration tatsächlich vorhanden ist. Eine lokale Python-Laufzeit allein ist keine eigenständige KI.
- **Lokaler PC / Offline-Node:** lokale Builds, Tests, Backups, Dokumentation und Offline-Arbeit, sobald der Rechner tatsächlich erreichbar und autorisiert ist. Der PC ist Infrastruktur, kein KI-Mitglied.

Der Nutzer wünscht, dass Council-Mitglieder einander Fragen und Aufgaben stellen, Annahmen kritisch prüfen und die bestbelegte Lösung gemeinsam herausarbeiten. Die allgemeine Methode und der Nachweis tatsächlicher Beteiligung sind im MAINPROMPT geregelt.

### Technische Projektunterlagen
- [Technischer Relay und Provider-Konfiguration](../AI_TEAM_SETUP.md)
- [Council-Governance und Projektgrenzen](https://github.com/mouzzlii/Fuck/blob/main/KI-COUNCIL-GOVERNANCE.md)
- [Live- und Integrationsstatus](COUNCIL_LIVE_STATUS.md)

`COUNCIL_LIVE_STATUS.md` dokumentiert pro Instanz/Verbindung Anbieter bzw. lokale Komponente, Verbindungsart, letzten erfolgreichen Verbindungstest, Berechtigungsumfang, Kostenstatus, letzten real gesendeten Auftrag, Antwortnachweis, Teststatus und offene Blocker. Keine Secrets oder Tokens eintragen. Veraltete Angaben als historisch kennzeichnen.

### Statusgrenze
Eine gewünschte Architektur, ein vorbereiteter Relay, ein Modell-Alias oder eine vorhandene API-Konfiguration beweist keine aktive Modell-Inferenz. Für Live-Status gelten ausschließlich die Nachweiskriterien des MAINPROMPT 3.0.5 § 4.3.

## 10. TRAKUNA-Pilot – projektbezogene Realbetrieb-Simulation

Für den TRAKUNA-Paketshop-Pilot gelten zusätzlich zu MAINPROMPT 3.0.5 und den TRAKUNA-Projektspezifikationen:
- Paketshop-Mitarbeiter sollen den vorgesehenen Arbeitsablauf möglichst realitätsnah testen können.
- Bis zur gesonderten Freigabe bleiben echte Carrier-Buchungen, Labelkäufe, verbindliche Auftragsübermittlungen und kostenpflichtige Schritte technisch gesperrt.
- Jeder simulierte Buchungsschritt muss sichtbar als Simulation erscheinen und protokollieren, welche Aktion vorbereitet worden wäre.
- Scanner-, Kamera-, Druck- und Portal-/Carrier-Tests sind getrennte Testbereiche. Ein erfolgreiches APK-Build oder ein Emulatorlauf ist kein physischer Geräte-/Druckernachweis.
- Vor Weitergabe einer APK: exakten Quell-Commit mit erfolgreichem Build verknüpfen, Instrumentierungsergebnis abwarten, Artefakt-Hash notieren, Installations-/Deinstallationsrisiken prüfen und eine verständliche Mitarbeiteranleitung bereitstellen.
- Kein Mitarbeiter soll echte Kundendaten, echte Buchungen oder produktive Zugangsdaten für einen nicht freigegebenen Test verwenden. Testdaten und organisatorische Zustimmung des Paketshops müssen vor Ort geklärt sein.

Diese Punkte sind TRAKUNA-spezifische Pilotanforderungen, keine zweite globale Testmethodik. Die allgemeine Testmethodik und die Hard-Gate-Regeln stehen im MAINPROMPT 3.0.5 § 7.2.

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


### JOBPLATTFORM AT – eigenständiges Jobplattform-Projekt (aktualisiert 02.12.2026)

**Repository:** [mouzzlii/jobplattform-at](https://github.com/mouzzlii/jobplattform-at)

- `main` ist weiterhin eine sehr knappe Ausgangsbasis; das Root-README beschreibt noch eine Android-Debug-APK-Pipeline. Die tatsächliche Web-/PWA-Demo befindet sich in offenen Feature-Branches und ist nicht in `main` integriert.
- **PR #2 – Login-Einstieg:** Draft, offen, ungemergt; Branch `feature/login-entry-screen`, Base `main`, aktueller Head `fd0114bd5d349a4e7eecc4e44f72086660e23bf3`; native Node.js-22-Regressionstests **6/6 bestanden** über GitHub Actions Lauf [46852398233](https://github.com/mouzzlii/jobplattform-at/actions/runs/46852398233). Die PR-relevanten Tests starten automatisch und sind auf PRs gegen `main` begrenzt, damit PR #4 keine doppelten Plattformläufe auslöst.
- **PR #4 – MEIN BERUFSKOMPASS:** Draft, offen, ungemergt; Branch `feature/berufskompass-prototype-2026-12-01`, Base `feature/login-entry-screen` (bewusst gestapelt auf PR #2), aktueller Head `37ba56e5f67bb78de22f251fbbdac721bd7d7e4`; PR offen, `mergeable=true`. Keine direkte Integration in `main`, bevor PR #2 und die Branch-Abhängigkeit kontrolliert aufgelöst sind.
- MEIN BERUFSKOMPASS ist als lokale, deterministische Gesprächsdemo implementiert: freie Texteingabe, adaptive Folgefragen, getrennte Hinweise zu Interessen, Lernzielen, Berufswünschen, berichteter Erfahrung, Selbsteinschätzungen und Arbeitsbedingungen, Korrekturmöglichkeit sowie vorsichtige Konfliktklärung. Es ist ausdrücklich **noch keine KI-Beratung**, kein validierter psychologischer Test und kein belastbares Berufsprofil. Antworten werden im Prototyp nicht an einen KI-Dienst übertragen und nicht dauerhaft als Nutzerprofil gespeichert.
- Native Node.js-22-Regressionstests für den aktuellen PR-Head `37ba56e5f67bb78de22f251fbbdac721bd7d7e4`: der aktuelle Node.js-22-Lauf [46859236965](https://github.com/mouzzlii/jobplattform-at/actions/runs/46859236965) ist erfolgreich: **180/180 Tests bestanden, 0 fehlgeschlagen**. Neue Regressionen prüfen getrennte Satzteile bei verneinter bzw. fehlender Erfahrung und positiv berichteter Berufstätigkeit; die Evidenzklassifikation bleibt konservativ. Die Suite umfasst Engine-, Validator-, 15 synthetische Gesprächsszenarien und Plattform-/PWA-Regressionstests. Der Workflow läuft bei PR-relevanten Code- und Dokumentationsänderungen sowie manuell; der doppelte Push-/PR-Trigger wurde entfernt. Browser-/Smartphone-/Accessibility-Abnahme, echte KI-Modell-Evaluation, externe Fachvalidierung, Datenschutz-/Rechtsfreigabe und Produktionsbereitstellung bleiben offen.
- **PR #5 – zusätzliche Satzgrenzen-Härtung:** [PR #5](https://github.com/mouzzlii/jobplattform-at/pull/5), Draft, offen, ungemergt; Branch `feature/berufskompass-experience-clauses-2026-12-02`, Base `feature/berufskompass-prototype-2026-12-01`, aktueller Head `c0de4b691f1839b18af3038d203d1e1eb43fe7f6`. Die Erfahrungsklassifikation trennt nun auch koordinierte Teilsätze mit „und“; drei neue Regressionen prüfen eine verneinte Tätigkeit neben einer positiven Berufserfahrung in beiden Reihenfolgen sowie gemischte Evidenz. GitHub Actions Lauf [46863133402](https://github.com/mouzzlii/jobplattform-at/actions/runs/46863133402) erfolgreich: **183/183 Tests bestanden, 0 fehlgeschlagen** (Node.js 22). PR #5 ist eine weitere gestapelte Abhängigkeit und darf nicht separat in `main` integriert werden.
- **PR #6 – Schutz vor übergreifenden Fähigkeits-Falschpositiven:** [PR #6](https://github.com/mouzzlii/jobplattform-at/pull/6), Draft, offen, ungemergt; Branch `feature/berufskompass-skill-clause-safety-2026-12-02`, Base PR-#5-Branch `feature/berufskompass-experience-clauses-2026-12-02`, Head `d9d3bf497e6fd4935e742ef46f45c272c381d9c0`. Fähigkeits-Selbsteinschätzungen werden bei neuem Subjekt nach „und ich“ getrennt ausgewertet. Drei Regressionen prüfen, dass eine positive Aussage über Erklären keine verneinte Organisationsfähigkeit aufwertet und umgekehrt; eine gemeinsame positive Formulierung ohne wiederholtes Subjekt bleibt erhalten. GitHub Actions Lauf [46863769712](https://github.com/mouzzlii/jobplattform-at/actions/runs/46863769712) erfolgreich: **186/186 Tests bestanden, 0 fehlgeschlagen** (Node.js 22). PR #6 bleibt Draft und ist gestapelt; kein Merge/Deployment.
- `main` bleibt unverändert; kein produktiver Deployment- oder Nutzertestnachweis. Kein unabhängiger externer KI-Council-Review wurde durchgeführt.
- Nächster sicherer Schritt: adversariale Sprachtests und Browser-/Mobilabnahme fortsetzen; anschließend PR #2/#4 als zusammenhängende Integrationslinie kontrolliert prüfen. Keine Vermischung mit KREISLAUF-Daten oder anderen Projektkonten.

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

- Maßgebliche globale Arbeitsverfassung ist inzwischen **MAINPROMPT 3.0.5** in mouzzlii/KI-Arbeitsplatz; ältere Versionsangaben in diesem historischen Baseline-Text sind überholt.
- **KREISLAUF PR #38** bleibt der vorhandene zentrale Portfolio-/Relay-Kandidat. PR #39 ist geschlossen und wird nicht zusätzlich integriert. PR #38 ist offen, Draft und hat 0 Reviews. Der aktuelle Branchvergleich gegen main (Basis 09b55dca1042427a2693d40ebd5747bc918a186b) ist diverged: **163 Commits voraus, 104 zurück**, 15 geänderte Dateien, Merge-Base 71fb0e07740150be13d40b1aef10ba269fe264b8. Kein Rebase oder Merge.
- Frühere Relay-/Build-CI-Erfolge beziehen sich auf ältere PR-Heads. Der letzte dokumentierte Datenschutz-Readback auf Head a74d8b3efec122ff24b166c05cf7b39499c51d61 weist keinen neuen Actions-Lauf nach. Die alte READY-Preview ist kein Nachweis für den aktuellen Branch-Head; Vercel meldete das Free-Tier-Limit api-deployments-free-per-day. Keine weiteren Deployments oder Upgrades ohne Freigabe.
- Der Workflow auf main .github/workflows/ai-team-communication.yml wurde mit Commit 2e550e73134c12053318c462b0f70c0f53bba8ef durch false && auf Job-Ebene hart deaktiviert. AI_TEAM_SETUP.md dokumentiert dies mit Commit 09b55dca1042427a2693d40ebd5747bc918a186b. Der historische direkte Provider-Code bleibt vorhanden, kann über diesen Workflow aber nicht starten, solange die Sperre besteht.
- PR #38 enthält ebenfalls die harte false &&-Sperre und den Gateway-Umbau auf die vier Aliase GPT, Claude, Gemini und Grok. Das ist weiterhin Konfiguration/Implementierung auf einem Draft-Branch, kein Live-Council. Llama bleibt ohne nachgewiesene EU-Verarbeitung für vertrauliche Inhalte ausgeschlossen.
- Die fünf Vercel-Aliase sind aktiv konfiguriert; das Projektbudget von 5 USD/Monat ist ein Soft Cap und keine Freigabe. Die maßgebliche Zusatzkostenfreigabe bleibt **0 EUR**. Ein zusätzlicher Alias-Inferenzversuch wurde mit HTTP 403 abgewiesen; keine Modellantwort kam zurück, die anschließende Projekt-Usage-Abfrage enthielt keine Request-Zeilen. Keine weiteren Versuche.
- **KI-Arbeitsplatz PR #12** in mouzzlii/KI-Arbeitsplatz ist eine separate Offline-/Mock-Workbench mit synthetischen Rollen und Server-Bausteinen, keine produktive Live-Provider-Integration. Auch dieser Branch ist stark divergiert und bleibt offen/Draft. Nicht mit dem KREISLAUF-Relay zusammenführen, bevor die Zuständigkeiten und Übergabeschnittstelle gezielt abgeglichen sind.
- Das Vercel-Projekt collective-intelligence-council ist eine separate Eve-Prototypbereitstellung ohne nachgewiesene GitHub-Quellverknüpfung. Es ist nicht mit dem KREISLAUF-Relay oder der KI-Arbeitsplatz-PWA gleichzusetzen.

**Nächster sicherer Schritt:** Keine der divergierten Draft-Linien mergen. Die bestehende main-Sperre beibehalten; als Nächstes eine kontrollierte Konsolidierung der Council-Architektur auf Basis des aktuellen main vorbereiten und vor jeder späteren Aktivierung eine numerische, anwendungsseitige Kostenobergrenze mit atomarer Reservierung und ausdrücklicher Nutzerfreigabe nachweisen.


## JOBPLATTFORM AT – MEIN BERUFSKOMPASS (2026-12-02, weiterer Prüfschritt)

- Neuer Draft-PR [#7](https://github.com/mouzzlii/jobplattform-at/pull/7), Branch `feature/berufskompass-evidence-negation-safety-2026-12-02`, gestapelt auf PR #6. Verhindert, dass eine verneinte Fähigkeitsüberzeugung wie „Ich bin überzeugt, dass ich nicht gut organisieren kann“ als positive Selbsteinschätzung klassifiziert wird.
- Negationsprüfung bleibt satz-/kontextbezogen: Kommas leiten häufig Nebensätze ein und dürfen die Negationsreichweite nicht ungewollt abschneiden. „Nicht nur“ und doppelte Verneinung werden durch Regressionstests ausdrücklich gegen Fehlklassifikation abgesichert.
- Exakter PR-Head: `b89c8feb1258c25cf646c8cef45fa868025aaf94`. GitHub Actions Lauf [46865559793](https://github.com/mouzzlii/jobplattform-at/actions/runs/46865559793): **190/190 Tests bestanden, 0 fehlgeschlagen**, Node.js 22. Ein vorheriger Lauf schlug zunächst bei einem Komma-/Nebensatzfall fehl; die Ursache wurde korrigiert und der vollständige Lauf am aktualisierten Head war erfolgreich.
- PR #7 ist offen, Draft und ungemergt. PR #6 bleibt offen/Draft. Kein Merge nach `jobplattform-at/main`, kein Deployment, keine externe KI-/Council-Abfrage.
- Weiterhin keine Browser-/Android-Abnahme, keine echte KI-Beratung, keine unabhängige fachliche Validierung und keine rechtliche/DSGVO-Freigabe. Die 190 Tests belegen ausschließlich die deterministische Regression-Suite, nicht die Qualität einer späteren KI-Beratung.


## JOBPLATTFORM AT – MEIN BERUFSKOMPASS (2026-12-02, Fähigkeits-Evidenz und Korrekturen)

- Draft-PR [#7](https://github.com/mouzzlii/jobplattform-at/pull/7), Branch `feature/berufskompass-evidence-negation-safety-2026-12-02`, weiterhin auf PR #6 gestapelt. PR #6 und #7 sind offen, Draft und ungemergt; `jobplattform-at/main` bleibt unverändert.
- Fähigkeits-Selbsteinschätzungen werden nun pro Fähigkeit und in sprachlicher Reihenfolge ausgewertet. Lokale Verneinung in koordinierten Sätzen wird nicht mehr als positive Fähigkeit übernommen; nachgestellte Verneinungen und umgekehrte deutsche Formulierungen wie „Organisieren liegt mir nicht“ werden berücksichtigt.
- Eine spätere ausdrückliche negative Einschätzung entfernt eine frühere positive Selbsteinschätzung derselben Fähigkeit; eine spätere positive Aussage ersetzt die negative. Bloße Arbeitswünsche („Ich will nicht organisieren“) werden nicht als Fähigkeitsurteil gespeichert.
- „Nicht nur“ und bestimmte doppelte Verneinungen bleiben von echter Ablehnung getrennt. Korrekturen entfernen die ausgewählte Fähigkeit samt zugehöriger Evidenzklassifikation, lassen aber unabhängige Fähigkeiten und nicht zugeordnete Erfahrungsnachweise bestehen.
- Exakter PR-Head: `7cdad1f3d50f88cc759a94cbf56e1003e55ddf59`. GitHub Actions Lauf [46879783449](https://github.com/mouzzlii/jobplattform-at/actions/runs/46879783449): **206/206 Tests bestanden, 0 fehlgeschlagen**, Node.js 22. Frühere Testläufe deckten Fehler in Negationsreichweite und Korrektur-Erhalt auf; diese wurden vor dem erfolgreichen Lauf behoben.
- Änderung betrifft nur den lokalen deterministischen Regelkern und dessen Regressionstests. Keine externe KI-Abfrage, keine Kosten, kein persistentes Nutzerprofil, kein Deployment.
- Weiterhin keine Browser-/Android-Abnahme, keine echte KI-Beratung, keine unabhängige psychologische/fachliche Validierung und keine rechtliche/DSGVO-Freigabe. Die Tests sind kein Nachweis psychologischer Validität oder Produktreife.


## JOBPLATTFORM AT – MEIN BERUFSKOMPASS (2026-12-02, Verlaufskonsistenz der Fähigkeits-Evidenz)

- Neuer Draft-PR [#8](https://github.com/mouzzlii/jobplattform-at/pull/8), Branch `feature/berufskompass-evidence-history-consistency-2026-12-02`, gestapelt auf PR #7. Er korrigiert einen zuvor übersehenen Verlaufskonsistenzfehler: Eine spätere negative Fähigkeits-Selbsteinschätzung entfernte zwar den aktuellen positiven Fähigkeitseintrag, ließ aber die frühere positive Evidenzklassifikation im Gesprächsverlauf zurück.
- Neue ausdrückliche Fähigkeitsbewertungen entfernen jetzt nur die ältere Zuordnung derselben Fähigkeit aus vorherigen Evidenzdatensätzen. Unabhängige Fähigkeiten und Signalbelege bleiben erhalten. Positive und negative Fähigkeitsbewertungen in derselben Antwort werden als gemischt klassifiziert, nicht als pauschal positive Selbsteinschätzung.
- Die Klassifikation allgemeiner Selbsteinschätzungen außerhalb der vier derzeit modellierten Fähigkeitsdimensionen bleibt erhalten; negative-only Fähigkeitsurteile werden weiterhin nicht als positive Selbsteinschätzung ausgegeben.
- Exakter PR-Head: `e2c3704c7ebfefb76e730b4179922d6124cf5059`. GitHub Actions Lauf [46880916940](https://github.com/mouzzlii/jobplattform-at/actions/runs/46880916940): **210/210 Tests bestanden, 0 fehlgeschlagen**, Node.js 22. Ein erster Lauf zeigte sechs Regressionen; die Klassifikations-Fallbacks und ein fehlerhafter Regressionserwartungswert wurden korrigiert, bevor der erfolgreiche Lauf abgeschlossen wurde.
- PR #8 ist offen, Draft und ungemergt; PR #7 bleibt offen/Draft. Kein Merge nach `jobplattform-at/main`, kein Deployment, keine externen Modellaufrufe und keine Kosten.
- Weiterhin keine Browser-/Android-Abnahme, keine echte KI-Beratung, keine unabhängige fachliche/psychologische Validierung und keine rechtliche/DSGVO-Freigabe. Die 210 Tests belegen ausschließlich die deterministische Regression-Suite, nicht psychologische Validität oder Produktreife.


## JOBPLATTFORM AT – MEIN BERUFSKOMPASS (2026-12-02, Trennung von Fähigkeit und Interesse)

- Neuer Draft-PR [#9](https://github.com/mouzzlii/jobplattform-at/pull/9), Branch `feature/berufskompass-interest-skill-separation-2026-12-02`, gestapelt auf PR #8. Er verhindert, dass eine reine Fähigkeitsselbsteinschätzung wie „Ich kann gut erklären“ allein wegen des erkannten Tätigkeitsworts als positives Berufsinteresse gespeichert wird.
- Fähigkeit, Interesse und explizite Abneigung bleiben getrennt: Fähigkeitshinweise unterdrücken nur automatisch abgeleitete positive Interessen; eine ausdrücklich negative Aussage bleibt negativ. Ein separat genanntes Interesse bleibt erhalten, ebenso ausdrücklich formulierte Freude an einer Tätigkeit (auch mit Rückbezug wie „das macht mir Spaß“).
- Neue Regressionen prüfen reine Fähigkeitsbehauptungen, unabhängiges Technikinteresse, ausdrücklich genannte Freude, Hilfsbereitschaft als Fähigkeit versus Hilfsinteresse und die Erhaltung expliziter Abneigung.
- Exakter PR-Head: `40e60492d3d4a850b4ba0c89c7393efb4bd9b614`. GitHub Actions Lauf [46882429273](https://github.com/mouzzlii/jobplattform-at/actions/runs/46882429273): **216/216 Tests bestanden, 0 fehlgeschlagen**, Node.js 22. Zwei vorherige Läufe deckten zunächst fünf und danach einen weiteren Regressionseffekt auf; Negationsreihenfolge und die Klassifikation anaphorischer Freude wurden vor dem erfolgreichen exakten Head-Lauf korrigiert.
- PR #9 ist offen, Draft und ungemergt; er baut auf PR #8 auf. PRs #6–#9 bleiben offen/Draft. Kein Merge nach `jobplattform-at/main`, kein Deployment, keine externen Modellaufrufe und keine Kosten.
- Die Erkennung bleibt lexikalisch und begrenzt. Es gibt weiterhin keine Browser-/Android-Abnahme, keine echte KI-Beratung, keine unabhängige psychologische/fachliche Validierung und keine rechtliche/DSGVO-Freigabe. 216 Tests belegen nur die deterministische Regression-Suite, nicht psychologische Validität oder Produktreife.


## JOBPLATTFORM AT – MEIN BERUFSKOMPASS (2026-12-02, getrennte Korrekturen für Interesse und Fähigkeit)

- Neuer Draft-PR [#10](https://github.com/mouzzlii/jobplattform-at/pull/10), Branch `feature/berufskompass-typed-corrections-2026-12-02`, gestapelt auf PR #9. Bei gleichnamigen Merkmalen wie „Kommunikation“ konnte die bisherige Korrektur einen Interessenhinweis und eine Fähigkeitsselbsteinschätzung gleichzeitig löschen. Das widersprach dem Grundsatz, dass beide getrennt korrigierbar sein müssen.
- Korrekturen akzeptieren jetzt typisierte Ziele (`signal` oder `skill`). Die Oberfläche zeigt getrennte, eindeutig bezeichnete Korrekturaktionen, wenn sowohl Interesse als auch Fähigkeit vorliegen. Die bisherige Zeichenketten-API bleibt rückwärtskompatibel und entfernt weiterhin beide Typen, wenn sie ausdrücklich so aufgerufen wird.
- Fähigkeitsprüfungs-Antworten geben separat erkannte Interessen an die Oberfläche weiter, sodass beide Korrekturaktionen angezeigt werden können.
- Exakter PR-Head: `5e2feacaad264a5682744a105154ab8322cd1154`. GitHub Actions Lauf [46883045628](https://github.com/mouzzlii/jobplattform-at/actions/runs/46883045628): **219/219 Tests bestanden, 0 fehlgeschlagen**, Node.js 22. Ein erster Lauf deckte drei Fehler in Testannahmen/Fixtures auf; diese wurden vor dem erfolgreichen exakten Head-Lauf korrigiert.
- PR #10 ist offen, Draft und ungemergt; er baut auf PR #9 auf. PRs #6–#10 bleiben offen/Draft. Kein Merge nach `jobplattform-at/main`, kein Deployment, keine externen Modellaufrufe und keine Kosten.
- Die Änderungen betreffen den lokalen deterministischen Regelkern und die Prototyp-Oberfläche. Browser-/Android-Abnahme, echte KI-Beratung, unabhängige psychologische/fachliche Validierung und rechtliche/DSGVO-Freigabe bleiben offen. 219 Tests belegen ausschließlich die automatisierte Regression-Suite, nicht Produktreife.


## Aktualitätsnachtrag – GitHub-Read-back vom 16.12.2026

Dieser Nachtrag aktualisiert die KREISLAUF-/Underground-Scooter-Quellen auf Basis direkter GitHub-Branch-, PR-, Compare- und Actions-Abfragen. Ältere Abschnitte bleiben als Historie erhalten.

- **KREISLAUF main:** aktueller Head `7b7e798592f1e209c91d8aa3bd58459f3b34d921` (Dokumentationscommit zur Chroniken-Quest-Baseline). Der Main-Workflow „KREISLAUF – Build und Tests“ lief auf exakt diesem Commit erfolgreich.
- **Underground Scooter Racing – fortgeschrittener Kandidat:** Branch `feature/underground-scooter-masterpiece-20261213`, Head `06fb02d8ecdc79948d5b95561abaff428be7ee7f`. Compare gegen aktuellen main: **68 Commits voraus / 9 zurück**, divergiert. Auf exakt diesem letzten Branch-Commit waren „Underground Scooter Racing Web Validation“ und „Underground Scooter Racing Android APK“ erfolgreich. Der Branch ist damit ein ernsthafter Integrationskandidat, aber nicht automatisch mergebereit. Vor einer Übernahme müssen die neun Main-Commits, alle Änderungen an denselben Spiel-Dateien und die vollständige Testmatrix abgeglichen werden.
- **Älterer visueller PR #80:** Branch `coord/usr-gta-visual-final-reviewed-20261210`, Head `d36749a09aafd09702c3eae0b0da00097baab782`. Gegen aktuellen main: **400 Commits voraus / 40 zurück**, 33 geänderte Dateien. Seine Android-/Web-CI war auf dem exakten PR-Head erfolgreich; das macht ihn nicht zum neuesten Stand. PR #80 baut auf einem älteren Gameplay-Branch auf und darf nicht parallel als zweite Quelle für dieselben Stadt-/Rendering-Dateien weiterentwickelt werden. Ein Vergleich mit dem Masterpiece-Branch ist vor selektiver Übernahme erforderlich.
- **PR-Landschaft:** PR #81 (Portfolio-Dokumentation), #80 (Stadt-/Night-Rendering), #77 (In-Game-Werbung), #76 (Schutz vor automatischen APK-Releases), #75 (KREISLAUF-/Menschheitsfamilie-Baseline), #74/#73 (Scooter-Detail/Visuals), #72/#69 (Open World/Steuerung) sind offen; mehrere sind Drafts und überlappen sich. Keine dieser PRs wurde durch diesen Read-back gemergt oder geschlossen.
- **Verbindliche Arbeitsweise:** Den Masterpiece-Branch zuerst gegen aktuellen main reconciliieren. Nur sichere, nachvollziehbare Änderungen übernehmen; keine zweite parallele Scooter-Implementierung starten. Nach Reconciliation erneute Web- und Android-CI auf dem resultierenden exakten Commit ausführen. Erst danach über eine Integration entscheiden.
- **Abnahmegrenze:** Erfolgreiche GitHub-CI ist kein physischer Pixel-10-Pro-Test. FPS, Wärme, Akkulast, Bewegungssensoren, Touch-/Joystick-Steuerung und tatsächliches Spielgefühl auf dem Gerät bleiben offen. Kein Release, kein Deployment und kein Merge wurde ausgeführt.
- **Globale Arbeitsverfassung:** MAINPROMPT **4.0.1** auf `mouzzlii/KI-Arbeitsplatz/main` ist kanonisch. CHRONOS bleibt gemäß der aktuellen Nutzerentscheidung ein DOUBLEYOU-internes/modulares Arbeitspaket und kein eigenständiger Produktstrang.



## Aktueller Read-back – Underground Scooter Racing 0.9.14 (16.12.2026)

Dieser Nachtrag ersetzt für den aktuellen Spielstand die älteren Scooter-Statusangaben weiter oben; frühere PR-/Branchnotizen bleiben historische Quellen.

### Maßgeblicher Stand

- **Kanonischer Entwicklungsstand ist aktuell `main`**, nicht der ältere Masterpiece-Feature-Branch.
- Aktueller `main`-Head beim Read-back: `7b7e798592f1e209c91d8aa3bd58459f3b34d921`. Dieser letzte Commit ist ein Portfolio-Dokumentationscommit; der letzte Spielcode-Commit ist `6636ac2a5f542eab24bd9880c4ce14cafb430e21` (0.9.14).
- Android-Testversion: **0.9.14**. Der Spielcode enthält die 0.9.12-Neonstadt-Erweiterung, die 0.9.13-Checkpoint-Rallye und das 0.9.14-Traffic-Near-Miss-System.
- Die befahrbare Stadt umfasst laut Quell-/Projektstand 256 instanzierte Gebäude in elf Bezirken, elf Event-/Renn-Hotspots, acht Stuntzonen, fünf Erkundungsbeacons, sechs Begegnungsorte und sieben interaktive Bewohner. Die Karte wächst durch Siege/Erkundung; das ist ein ausgebauter Open-World-Prototyp, kein nahtloses AAA-Stadtspiel.
- Checkpoint Rally: sechs physische Dreispur-Tore, feste Spurfolge `[1,0,2,1,2,0]`, ein Tor zählt nur bei tatsächlichem Durchfahren des offenen Korridors; Distanz allein reicht nicht zum Sieg.
- Traffic Near-Miss: sauberer Hochgeschwindigkeits-Pass in einer definierten Distanzzone, Combo-/Belohnungslogik und Cooldown pro Fahrzeug; zu enge Durchfahrten bleiben Kollision/Abbremsung und werden nicht belohnt.
- Bestehende Fahrsteuerung, freie Erkundung, Storypfade, Scooter-Upgrades, Pfand-Sammeln und Begegnungen bleiben Teil der Hauptlinie. Android- und Browserquellen sind im CI-Paritätscheck synchronisiert.

### Exakte CI-Nachweise

Auf dem Spielcode-Commit `6636ac2a5f542eab24bd9880c4ce14cafb430e21` waren alle drei Workflows erfolgreich:

- Android APK [Run #49178982725](https://github.com/mouzzlii/Kreislauf/actions/runs/49178982725): Job `build-android`, 20/20 Schritte erfolgreich – Quell-/Steuerungschecks, Offline-Bundle, Android-Projektgenerierung, Icon, Capacitor-Sync, APK-Build und Artefakt-Upload.
- Web-Parität [Run #49178982665](https://github.com/mouzzlii/Kreislauf/actions/runs/49178982665): Job `validate-web-parity`, 10/10 Schritte erfolgreich – Smoke-/Regressionstests, Android-/Browser-Quellenvergleich und selbstständiges Browserbundle.
- KREISLAUF [Run #49178982728](https://github.com/mouzzlii/Kreislauf/actions/runs/49178982728): Job `build`, 11/11 Schritte erfolgreich – TypeScript, Tests, Qualität und Produktionsbuild der Plattform.
- Die vorangehenden Feature-Commits 0.9.12 (`c9f004550004b2cc385e1b130617f9cae9770309`) und 0.9.13 (`82da750f571bd13616275f7d9bbde3988114b3ef`) hatten ebenfalls jeweils erfolgreiche Android-, Web- und KREISLAUF-Läufe.
- Der Dokumentations-Head `7b7e798...` hatte zusätzlich KREISLAUF-Run [#49256359271](https://github.com/mouzzlii/Kreislauf/actions/runs/49256359271) erfolgreich. Kein neuer Android-/Web-Build auf diesem reinen Dokumentationscommit wird behauptet; der zugrunde liegende Spielcode-Commit 0.9.14 besitzt die oben genannten exakten grünen Läufe.

### Branch- und PR-Konsolidierung

- `feature/underground-scooter-masterpiece-20261213` Head `06fb02d8ecdc79948d5b95561abaff428be7ee7f`: **68 Commits voraus / 10 zurück** gegenüber aktuellem `main`. Sein dokumentierter Stand ist 0.9.12. Android-/Web-CI war auf genau diesem Head erfolgreich (Android #49171405085, Web #49171405236), aber der Branch ist gegenüber main älter.
- Der Quellvergleich zeigt: `city-world.js` und `index.html` sind zwischen diesem Branch und main bytegleich; `world.json` unterscheidet sich nur durch die explizite Checkpoint-Spurfolge; die Funktionsdeklarationen aus dem Masterpiece-Branch sind vollständig in main vorhanden. Main ergänzt zwölf Funktionen für physische Checkpoint-Tore und Near-Miss-System, die im älteren Branch fehlen. Main hat daher den stärkeren aktuellen Funktionsstand.
- PR #80 bleibt ein offener Draft auf einer älteren Gameplay-Basis, nicht der aktuelle Integrationsweg. PR #72/#73/#74/#77 haben eigene ältere/verzweigte Basen; nicht blind zusammenführen. PR #77 ist ein separater In-Game-Advertising-Prototyp und im aktuellen 0.9.14-Spielcode nicht als integriertes DOUBLEYOU-Werbesystem nachgewiesen.
- **Arbeitsentscheidung:** Keine neue parallele Entwicklung auf dem älteren Masterpiece-/PR-80-Zweig beginnen. Neue Änderungen auf aktuellem `main` aufbauen. Einzigartige Inhalte aus alten PRs nur nach konkretem Datei-/Funktionsvergleich übernehmen; keine PR-Merges oder Branchlöschungen ohne gesonderte Freigabe.

### Noch offene Abnahme

- Kein physischer Pixel-10-Pro-Test des 0.9.14-APK nachgewiesen.
- Keine belastbare FPS-/Frametime-/Temperatur-/Akkumessung auf dem HP ProBook oder Pixel.
- Kein bestätigter Test des Motion-Sensor-Verhaltens auf Pixel 10 Pro.
- Web-/CI-Parität beweist keine visuelle Gleichwertigkeit auf realen Displays.
- Spielwährung bleibt fiktiv; keine realen Geld-/Pfandtransaktionen.
- Kein Deployment oder Release aus diesem Read-back ausgelöst.

**Nächste sinnvolle Arbeit:** Den aktuellen 0.9.14-Hauptstand als Basis sichern und die reale Pixel-/PC-Abnahme vorbereiten; erst anhand dieser Messungen gezielt Performance- oder Steuerungsänderungen vornehmen.

### 0.9.14-Testartefakte – Read-back und lokale Paketprüfung (16.12.2026)

- GitHub Actions Android-Run [#49178982725](https://github.com/mouzzlii/Kreislauf/actions/runs/49178982725) enthält Artifact **underground-scooter-racing-apk**, ID `16702728489`, SHA-256 des ZIP-Artefakts `2ab472e48659b11a10acc7fe4404b46da66d99588585487c2a7476ea6d0399fc`, Größe 4.002.624 Bytes, Ablaufdatum 27.12.2026.
- Das Artefakt wurde in dieser Sitzung tatsächlich heruntergeladen und entpackt. APK-Datei: 4.404.194 Bytes, SHA-256 `8f1379ff8598e80340dde0e5e42e7f7d430746625abd8d9a1c7f67c5eebcae94`. Dateityp wurde als Android APK erkannt; der enthaltene lokale Spielbundle-Pfad ist vorhanden.
- Das eingebettete `game.bundle.js` wurde lokal mit `node --check` geprüft; Ergebnis erfolgreich. Die enthaltenen `world.json` und `story.json` sind gültiges JSON. Die Bundle-Prüfung bestätigt die Checkpoint- und Near-Miss-Funktionen; im Bundle wurde keine externe Runtime-CDN-Abhängigkeit gefunden.
- Zusätzlich wurde aus genau diesen APK-Webassets ein separates PC-Testpaket gebaut: `Underground-Scooter-Racing-PC-0.9.14.zip`, 309 KB, SHA-256 `a76d287a3468be8d2138db1b45c34913d08dd14c3377550c8b6ee1800f919500`. Enthält `index.html`, `boot.js`, `game.bundle.js`, `world.json`, `story.json`, App-Icon und Windows-Testanleitung. ZIP-Integrität, JSON und JS-Syntax lokal geprüft.
- Für den PC-Test muss das ZIP entpackt und ein lokaler HTTP-Server gestartet werden (Anleitung im Paket); nicht direkt über `file://` öffnen. Windows-Beispiel: `py -m http.server 8000`, dann `http://127.0.0.1:8000/`.
- **Grenze:** Der lokale Bundle-Check und CI ersetzen weder APK-Installation noch Pixel-10-Pro-/HP-Display-, Sensor-, FPS-, Wärme- oder Akkutest. Es wurde kein Gerät angeschlossen oder die App installiert.


## Underground Scooter Racing – Near-Miss-Combo-Regression, 16.12.2026

- Neue isolierte Arbeitsbranch `feature/scooter-nearmiss-combo-regression-20261216` auf dem aktuellen main-Dokumentationsstand `c3e5d90c8c90b36d55cfb855407c9640e8622ea7` erstellt; main blieb unverändert.
- PR [#82](https://github.com/mouzzlii/Kreislauf/pull/82) ist Draft/offen/unmerged. Head: `4fc73a4334e2b12199fbcc2eacde5f8017028ba0`.
- Die Near-Miss-Combo-Zeitsteuerung wurde in die reine Funktion `advanceNearMissCombo()` extrahiert. Android- und Browser-Quellcode bleiben bytegleich. Die Änderung erhält das normale 4,5-Sekunden-Verhalten, begrenzt fehlerhafte Timer-/Combo-Werte und macht die Ablaufgrenze testbar.
- Acht Regression-Assertions ergänzt: frische Combo, knapp vor Ablauf, exakte Ablaufgrenze, überlange Framezeit, negative Framezeit, überhöhte Combo, ungültige Timerwerte und Nutzung im Open-World-Update.
- **Direkt ausgeführt:** sieben Grenzfälle der extrahierten Funktion im Code-Mode bestanden; Android-/Browser-Dateien bytegleich bestätigt. Das ist ein gezielter Helper-Test, kein vollständiger Node-/Android-Build.
- **CI-Grenze:** Für den PR-Head wurden keine GitHub-Actions-Läufe gefunden. Der einzige sichtbare Combined-Status ist Vercel und zählt nicht als Testnachweis. Vollständige Smoke-/Android-/Web-Regression daher noch nicht bestätigt.
- Nächster Schritt: CI-Ursache für den neuen PR klären bzw. eine echte lokale Node-/Android-Ausführung ermöglichen. Bis dahin Draft belassen; kein Merge, Release oder Deployment.

- **Zusätzliche lokale Parse-Prüfung nach dem PR-Update:** Spielmodul und Smoke-Check-Datei wurden im Code-Mode syntaktisch geparst (statische Imports entfernt; `import.meta.dirname` für den Parser-Wrapper normalisiert). Android-/Browser-Quellcode erneut bytegleich. Das ist ausdrücklich kein vollständiger `npm test`- oder APK-Build.

- **Zusätzliche Scooter-Prüfung auf PR #82:** Das komplette `tests/smoke-check.mjs` wurde im isolierten Node-kompatiblen Harness mit allen 15 gelesenen Repo-Dateien plus echtem 5.035-Byte-JPEG-Icon ausgeführt; alle Smoke-Assertions bestanden. Syntaxprüfungen wurden durch einen isolierten Parser-Wrapper mit ESM-/`import.meta`-Normalisierung ersetzt. Daher ausdrücklich kein nativer Node-Prozess, kein `npm test`, kein Android-Gradle-Build. GitHub Actions bleibt ohne Lauf auf PR-Head; Ergebnis im PR-Kommentar festgehalten.

- **Property-Prüfung Near-Miss-Combo:** 100.000 deterministisch erzeugte Eingabekombinationen für `advanceNearMissCombo()` bestanden. Invarianten: Combo ganzzahlig 0..10, Timer endlich/nichtnegativ, Timer 0 setzt Combo zurück. Reiner Helper-Test, kein Spielbenchmark.

- **CI-/APK-Abnahme PR #82, 16.12.:** Auf Head `4fc73a4334e2b12199fbcc2eacde5f8017028ba0` sind Android APK, Web Validation und KREISLAUF Build/Tests erfolgreich (Runs `49854614752`, `49854614816`, `49854614789`). Android-Build 16/16 Schritte; Artefakt 4.002.794 Bytes. ZIP- und APK-Archive geprüft; APK 4.404.357 Bytes; `jarsigner -verify` erfolgreich mit selbstsignierter Debug-Zertifikatswarnung (kein Release-Zertifikat). Eingebettetes `game.bundle.js` und `boot.js` bestehen `node --check`; Welt-/Story-JSON valide; Near-Miss-Helper im Bundle. APK SHA-256 `55c9dfd69c2733a8b8317de9ad19511eee0fdc418a007e545b09cabb2a84c58f`. Physische Pixel-/HP-Abnahme und Performance-/Thermikmessung offen. PR bleibt Draft.

- **CI-Nachlauf Chroniken, 16.12.:** Ursache der fehlenden Auslösung identifiziert: Workflow in PR-#59-Basiszweig hatte keinen `pull_request`-Trigger und keinen Push-Filter für `feature/**`. PR [#61](https://github.com/mouzzlii/chroniken-der-vergessenen-reiche/pull/61) erstellt, Ziel ist bewusst der tatsächliche Basiszweig von #59 (`fix/dad-memory-friendly-atlas-20261211`), nicht main. PR #59 Workflowdatei wurde identisch aktualisiert (neuer Head `e2c89c0452b495a2de91994cc9c5808e25de698c`). Push- und PR-Run wurden ausgelöst, scheiterten beide vor dem ersten Step; Steps leer, Job-Log nicht abrufbar (`BlobNotFound`). Retry ebenfalls vor dem ersten Step gescheitert. Runner-Startursache offen; kein Codefehler bewiesen, kein erfolgreicher nativer Lauf. PR #59 und #61 bleiben Draft.
