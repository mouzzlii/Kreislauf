# Gemeinsame Projektsteuerung

**Grundstand:** 27.11.2026  
**Aktualitätsnachtrag:** 07.12.2026

Diese Datei ist die kurze operative Koordinationsseite für die Projektfamilie. Die globale Arbeitsverfassung ist ausschließlich [MAINPROMPT 3.0.8](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/MAINPROMPT.md). Die chatbasierte Projekt- und Entscheidungsreferenz liegt in [CHAT-PROJECT-BASELINE.md](CHAT-PROJECT-BASELINE.md); sie bündelt bestätigte Ziele, Repository-Zuordnungen, Statusgrenzen und offene Punkte. Die folgenden Regeln sind zusätzliche Projektfamilien-Vorgaben, keine zweite globale Arbeitsverfassung.

## Aktueller Read-back – 07.12.2026

Diese Ergänzung überschreibt veraltete Status-/Versionsangaben in der nachfolgenden historischen Koordinationsansicht. Die alte PR-/CI-Historie bleibt zur Recherche erhalten.

- **KREISLAUF und Menschheitsfamilie:** ein gemeinsames Produkt. KREISLAUF ist der kanonische Produkt-/Repository-Anker, Menschheitsfamilie die soziale Ebene; Yspertal/B36 bleibt Pilot. Zusammenführungs-Draft [PR #65](https://github.com/mouzzlii/Kreislauf/pull/65) ist offen und ungemergt. Die Plattform bleibt Demo/Entwicklungsstand.
- **TRAKUNA 3.0:** aktuelle Android-Neuentwicklung im [Pakete-Scanner PR #44](https://github.com/mouzzlii/Pakete-Scanner/pull/44), Draft und ungemergt. Exakter Head `a7ae645ecf8a19b70bfcf6c6f0d521969ea966d3`; [Actions #47774749552](https://github.com/mouzzlii/Pakete-Scanner/actions/runs/47774749552) vollständig erfolgreich, einschließlich 6 Emulator-Keystore-Tests. Test-APK 3.0.1-test / versionCode 42 liegt als Artefakt vor. Kein physischer Shop-/Pixeltest, keine reale Carrier- oder Druckerabnahme.
- **TRAKUNA-Altstände:** ältere PRs #18/#19/#29/#41/#42/#43 bleiben gezielte Quellen für GLS/ShipIT, Etiketten, IPP/WLAN-Druck und Carrier-Regeln; sie gelten nicht automatisch als in TRAKUNA 3.0 integriert. Die frühere PR-#30-Linie ist nicht mehr der aktuelle Clean-Start-Testbuild.
- **UNDERGROUND SCOOTER RACING:** eigenständiges Spielmodul im Repository KREISLAUF unter `apps/underground-scooter-racing-android` und `public/underground-scooter-racing`. Android-PR #69 und Browser-PR #72 sind Drafts; CI Android #47646159793, Pages #47646321292 und Web-Parität #47646321297 erfolgreich. Pixel-10-Pro-Sensor-/Performance-Praxisabnahme bleibt offen. Spiel und KREISLAUF-Plattform bleiben getrennte Produkte.
- **KI-Council:** kein Live-Council-Lauf behauptet. Die Schutzänderung [PR #62](https://github.com/mouzzlii/Kreislauf/pull/62) ist offen/Draft; main-Workflows zeigten am 06.12. `skipped`. Zusatzbudget bleibt 0 EUR; keine Provideraufrufe ohne Freigabe und harte Kostenkontrolle.
- **Handelswerkzeuge:** ALL-SCAN ist auf Branch `develop` weiterentwickelt (Stand Head `8a078d271b916afc5ff039bfbec59c0b0833f3f1`); SCAN-PROFIT 2.0.66 und INSERAT-PROFI AI bleiben getrennte Anwendungen. Der gemeinsame [Produktdaten- und Übergabevertrag v0.1](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/DOUBLEYOU/PRODUCT-DATA-INTEROP-CONTRACT-v0.1.md) ist bisher nur spezifiziert, nicht implementiert.
- **Zentrale Quellen:** [Aktueller Archiv-/Konsolidierungsindex](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/ARCHIVE-AND-CONSOLIDATION-INDEX-2026-12-07.md), [Projektkatalog](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/app/project-catalog.json), [Produktdatenvertrag](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/DOUBLEYOU/PRODUCT-DATA-INTEROP-CONTRACT-v0.1.md).

## Zusätzliche Projektfamilien-Regeln

Die globale Arbeitsweise, GitHub-Schutzregeln, Kosten-/Freigabegrenzen, Sicherheits- und Teststatussprache stehen im MAINPROMPT 3.0.8. Für diese Projektfamilie gelten ergänzend:
- Keine parallelen Änderungen an denselben Dateien ohne Abstimmung; TRAKUNA bearbeitet genau ein priorisiertes Ticket gleichzeitig.
- KREISLAUF–Menschheitsfamilie ist ein gemeinsames Produkt; innerhalb der Plattform bleiben Nutzer-, Organisations- und Vorgangsdaten sauber getrennt. TRAKUNA, SCAN-PROFIT, INSERAT-PROFI AI und CHRONOS behalten jeweils eigene Daten-, Berechtigungs- und Produktgrenzen.
- Projektübergreifende Module erst nach eigenständigen Tests, Sicherheitsprüfung und belegtem Wiederverwendungsnutzen übernehmen.
- Für TRAKUNA bleiben echte Carrier-Buchungen, Labelkäufe und verbindliche Auftragsübermittlungen bis zur jeweiligen Betreiber-/Carrier-Freigabe gesperrt.
- Für KREISLAUF bleiben echte Nutzerkonten, produktive Punkte-/Treuhandvorgänge und externe Transaktionen bis zur gesonderten Abnahme und Freigabe gesperrt.

## Operative Projektübersicht

| Projekt | Kanonische Quelle | Aktueller bestätigter Fokus / Grenze |
|---|---|---|
| TRAKUNA | [Android-Neuentwicklung PR #44](https://github.com/mouzzlii/Pakete-Scanner/pull/44) · [Gateway-Architektur](https://github.com/mouzzlii/multi-carrier-gateway) | TRAKUNA 3.0 Clean Start, Draft PR #44; exakter Head `a7ae645ecf8a19b70bfcf6c6f0d521969ea966d3`; Actions #47774749552 vollständig erfolgreich einschließlich 6 Emulator-Keystore-Tests. Testmodus; physischer Shop-/Drucker-/Carrier-Test bleibt offen. |
| KREISLAUF–Menschheitsfamilie | [mouzzlii/Kreislauf](https://github.com/mouzzlii/Kreislauf) · Zusammenführungs-Draft PR #65 | Ein gemeinsames regionales Tausch-, Punkte- und Gemeinschaftsprodukt; Yspertal/B36 als Pilot. Demo-/Entwicklungsbasis, keine öffentliche Produktionsabnahme. Supabase ist nicht automatisch angebunden. |
| UNDERGROUND SCOOTER RACING | [Android-PR #69](https://github.com/mouzzlii/Kreislauf/pull/69) · [Web-PR #72](https://github.com/mouzzlii/Kreislauf/pull/72) | Eigenständiges Spielmodul im Repository KREISLAUF; Android 0.9.11, Android-/Pages-/Web-CI erfolgreich. Physischer Pixel-10-Pro-Test bleibt offen; kein Teil der Tauschplattform. |
| ALL-SCAN | [mouzzlii/ALL-SCAN develop](https://github.com/mouzzlii/ALL-SCAN/tree/develop) | Eigenständige Schnäppchen-Community mit Produktcheck/Preisbeobachtung; aktueller Default-Branch ist develop. Händlerdaten-Import, öffentliche Mehrnutzerfunktion und Datenrechte je Quelle bleiben begrenzt. |
| SCAN-PROFIT | [mouzzlii/SCAN-PROFIT](https://github.com/mouzzlii/SCAN-PROFIT) | Version 2.0.66; Release-Dokumentation belegt 155/155 Tests und Vercel READY für den dokumentierten Commit. Direkte aktuelle HTTP-Prüfung und Android-Praxistest bleiben offen. |
| INSERAT-PROFI AI | [mouzzlii/INSERAT-PROFI-AI](https://github.com/mouzzlii/INSERAT-PROFI-AI) | Eigenständige Next.js-PWA; lokale Foto-/Entwurfsverwaltung und optionale serverseitige KI. Keine automatische willhaben-Veröffentlichung oder bestätigte Import-API. |
| CHRONOS | [mouzzlii/CHRONOS](https://github.com/mouzzlii/CHRONOS) | Privates lokales Fotoarchiv, Milestone 0.5. Desktop und Android getrennt; keine Sync-/Produktionsfreigabe. Nicht mit KRONOS 01 verwechseln. |
| KI-Arbeitsplatz | [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz) | Zentrale Koordination mit MAINPROMPT 3.0.8, PWA-Arbeitsplatz, 33-Einträge-Projektkatalog und Archiv-/Konsolidierungsindex. Kein live aktiver kostenpflichtiger Council-Aufruf nachgewiesen; Zusatzbudget 0 EUR. |
| Menschheitsfamilie | [mouzzlii/Gemeinwohl](https://github.com/mouzzlii/Gemeinwohl) | Eigenständige Community-Konzeption; Repo enthält derzeit ZIP-Artefakt, kein verifizierter vollständiger Quellbaum. Daten-/Berechtigungsgrenzen zu KREISLAUF bleiben getrennt. |

Weitere Konzept- und Forschungsstränge (KRONOS 01, KREISLAUF ReFlex/VacMail, VR-SCENT, KREISLAUF AIRLESS und Implosionsmotor) sind in der Projektbaseline aufgeführt. Vertrauliche technische Erfindungsdetails gehören nicht in dieses öffentliche Repository.

## KI-Team und externe Provider

- **Ziel:** ChatGPT koordiniert; Claude, Gemini, OpenAI/GPT und Grok sollen nachweislich unabhängig arbeiten und einander prüfen. Llama bleibt bis zu einer gesonderten EU-Datenschutzprüfung ausgeschlossen.
- **Aktiver KREISLAUF-`main`-Relay:** Issue #11 startet derzeit GPT (direkt), Claude (direkt), wahlweise Meta Muse oder Llama (direkt) und anschließend GPT-Synthese. Gemini und Grok sind im aktiven Relay nicht eingebunden.
- **Gateway-Entwicklung in Draft PR #38:** Exakter CI-Head `1e7abcc03021d6276a8ed947a1877646a367e808`; Relay-CI Run [46030025648](https://github.com/mouzzlii/Kreislauf/actions/runs/46030025648) erfolgreich, zehn Job-Schritte grün. Nur synthetische Vertragstests, keine Live-Inferenz.
- **Sicherheitsblocker PR #38:** Der frühere Entwurf erlaubte private `internal`-Quelltexte an GPT, Claude, Gemini und Grok. Im aktuellen Draft-Branch wurde dies technisch korrigiert: nur öffentliches Repository und `public`/`synthetic`/`anonymized` sind zulässig; private, interne und unbekannte Sichtbarkeit wird vor Quelltextzugriff fail-closed abgewiesen. Diese Korrektur ist nicht in `main` gemergt. Der strukturierte Eingang bleibt bis zur kontrollierten Integration und erneuten Prüfung deaktiviert; keine privaten Projektquellen an unbestätigte Provider-/Region-Routen senden.
- **Weitere Lücken:** Das Relay speichert nur Antworttexte, nicht die tatsächliche Provider-/Modell-/Endpoint-/Request-Identität; es gibt keine harte monetäre Kostenobergrenze oder atomare Budgetreservierung. Erstanalysen laufen nacheinander; eine eigenständige Peer-Review-Runde fehlt.
- **Integrationsstatus:** PR #38 bleibt Draft/ungemergt; gegenüber `main` divergiert (Merge-Base `71fb0e07740150be13d40b1aef10ba269fe264b8`); Ahead-/Behind-Zahlen ändern sich mit jedem Main-Commit und sind unmittelbar vor einer Konsolidierung neu zu prüfen. GitHub meldete zuletzt `mergeable=false`. Vercel-Preview wegen `build-rate-limit` fehlgeschlagen. Keine Integration ohne kontrollierte Konsolidierung und erneute Prüfung.
- **Gateway-Konfiguration:** Fünf aktive Vercel-Aliase für GPT-5, Claude Sonnet 4.6, Gemini 3 Flash, Grok 4.7 und Llama 4 Maverick sind read-only bestätigt. Alle führen ZDR und No-Prompt-Training. Nur Claude ist explizit auf EU-Bedrock/Vertex-Routen beschränkt; Llama bleibt auf öffentliche, synthetische oder anonymisierte Daten begrenzt.
- **Credentials:** `AI_GATEWAY_API_KEY` liegt im Vercel-Projekt nur für Preview/Development und wird nicht automatisch an GitHub Actions weitergereicht. Keine Secrets ausgelesen oder verändert.
- **Kosten:** Gateway-Projektbudget 5 USD/Monat, zuletzt 0 USD Verbrauch und 0 Requests im Sieben-Tage-Fenster. Dieses Budget ist ein Soft Cap. MAINPROMPT 3.0.5 setzt Zusatzbudget weiterhin auf 0 EUR; keine kostenpflichtigen Inferenzaufrufe ohne ausdrückliche Freigabe und harte anwendungsseitige Kostenkontrolle.
- **KI-Arbeitsplatz PR #12:** Lokale PWA-Mock-Workbench und isolierte serverseitige Orchestrierungs-/HTTP-Bausteine sind im Draft-Branch vorhanden. Aktueller Head `8498028a621126382e74044d5f586b028f4e18e1`, 18 geänderte Dateien; 106 Commits voraus und 38 zurück, `mergeable=false`. Quellstand: 22 Orchestrator- und 16 HTTP-Fälle, für den exakten Head ohne nachgewiesenen Actions-Lauf. `budget_settlement_failed` wird neu mit HTTP 503 behandelt. Vercel meldet `api-deployments-free-per-day` (>100 Deployments/24 h). Es fehlen persistente transaktionale Budget-/Recovery-/Usage-Dienste, eine deploybare Route, echte Auth-/CSRF-/Freigabe-/Audit-Dienste, Provideradapter und ChatGPT-Synthese.
- **Status:** Keine echten Provider-Aufrufe, keine unabhängigen externen Modellantworten und kein nachgewiesener Council-Durchlauf. Keine Inferenzkosten, keine Budgetänderung.
- **Nachweise:** [Council Live Status](COUNCIL_LIVE_STATUS.md), [Council Setup](../AI_TEAM_SETUP.md), [Projektbaseline](CHAT-PROJECT-BASELINE.md) und [MAINPROMPT 3.0.5](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/MAINPROMPT.md).

## Abnahme-Gates

1. Anforderungen und Nicht-Ziele dokumentiert.
2. Reproduzierbarer Quellcode und Abhängigkeiten versioniert.
3. Automatisierte Tests und Produktionsbuild erfolgreich.
4. Sicherheits- und Datenschutzprüfung abgeschlossen.
5. Ende-zu-Ende-Prüfung auf realistischen Geräten/Umgebungen abgeschlossen.
6. Externe Anbieter-/API-Freigaben rechtmäßig eingerichtet.
7. Backup, Wiederherstellung und Fehlerbehandlung geprüft.
8. Release-Artefakt, Installationsanleitung und Rollback-Verfahren vorhanden.
9. Offene Einschränkungen transparent dokumentiert.

## Statussprache

- **Entschieden:** ausdrücklich vom Nutzer festgelegt.
- **Geplant:** noch nicht implementiert.
- **Implementiert:** Code oder Dokumentation ist im genannten Branch vorhanden.
- **Automatisiert geprüft:** konkrete Tests/CI-Läufe für den exakten Commit erfolgreich.
- **Extern geprüft:** realer Geräte-/Anbieter-/Produktionsablauf tatsächlich getestet.
- **Produktionsbereit:** alle erforderlichen Abnahme-Gates erfüllt.

Nie einen Status aus einem anderen ableiten.


## Aktualitätsnachtrag – 08.12.2026: UNDERGROUND SCOOTER RACING

- Maßgeblicher kohärenter Kandidat ist Draft-PR [#72](https://github.com/mouzzlii/Kreislauf/pull/72), Branch `feat/usr-web-reconciled-20261206`, Head `39beab7ce9339e648cef4b1c2ea72897daa70b97`. Er enthält Open-World-Steuerung, Gebäudeinterieurs, separaten Fußgänger-Avatar und geparkten Scooter, Akku-/Ladestationen, Stadtarchitektur, Ladenfronten, Fußgänger, Pkw-Verkehr und detailliertere Scooter-/Fahrermodelle.
- PR #72 liegt 49 Commits ahead / 0 behind gegenüber gestapeltem PR-#69-Head `790e205f64209d306bcff9213ef5bb331f100a5d`; gegenüber aktuellem `main` `5380268cb748c400646b9b926d80b015cc8e1cfe` 392 ahead / 5 behind (Merge-Base `420799f10899b16772ae3feb226bc214913b8653`). Die fünf Main-Rückstände werden vor einer späteren Integration kontrolliert abgeglichen; kein blindes Mergen oder Rebase.
- Ältere visuelle Drafts #73 (4 ahead / 27 behind) und #74 (26 ahead / 27 behind) enthalten keine noch fehlende Funktion, die eine weitere Portierung rechtfertigt; relevante visuelle Funktionen sind bereits im PR-#72-Head enthalten. Keine Zusammenführung dieser divergierten Branches.
- Actions auf exakt diesem Head: Web-Validierung [#48163821433](https://github.com/mouzzlii/Kreislauf/actions/runs/48163821433), Browser-/Pages-Build [#48163821370](https://github.com/mouzzlii/Kreislauf/actions/runs/48163821370) und Android-APK-Build [#48163821461](https://github.com/mouzzlii/Kreislauf/actions/runs/48163821461) erfolgreich. Android-Build einschließlich Regressionen, Offline-Bundle-Prüfung, Capacitor-/Gradle-Debug-Build und Artefakt-Upload bestanden. Pages-Deploy übersprungen; keine Veröffentlichung.
- APK-Identität/Signatur/Berechtigungen, Pixel-10-Pro-Praxistest, FPS-Messung und visuelle Geräteabnahme bleiben offen.
