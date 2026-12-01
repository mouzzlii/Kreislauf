# Gemeinsame Projektsteuerung

**Stand:** 29.11.2026

Diese Datei ist die kurze operative Koordinationsseite für die Projektfamilie. Die globale Arbeitsverfassung ist ausschließlich [MAINPROMPT 2.2.2](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/MAINPROMPT.md). Die chatbasierte Projekt- und Entscheidungsreferenz liegt in [CHAT-PROJECT-BASELINE.md](CHAT-PROJECT-BASELINE.md); sie bündelt bestätigte Ziele, Repository-Zuordnungen, Statusgrenzen und offene Punkte. Die folgenden Regeln sind zusätzliche Projektfamilien-Vorgaben, keine zweite globale Arbeitsverfassung.

## Zusätzliche Projektfamilien-Regeln

Die globale Arbeitsweise, GitHub-Schutzregeln, Kosten-/Freigabegrenzen, Sicherheits- und Teststatussprache stehen im MAINPROMPT 2.2.2. Für diese Projektfamilie gelten ergänzend:
- Keine parallelen Änderungen an denselben Dateien ohne Abstimmung; TRAKUNA bearbeitet genau ein priorisiertes Ticket gleichzeitig.
- KREISLAUF, Menschheitsfamilie, TRAKUNA, SCAN-PROFIT, INSERAT-PROFI AI und CHRONOS behalten getrennte Daten-, Berechtigungs- und Produktgrenzen.
- Projektübergreifende Module erst nach eigenständigen Tests, Sicherheitsprüfung und belegtem Wiederverwendungsnutzen übernehmen.
- Für TRAKUNA bleiben echte Carrier-Buchungen, Labelkäufe und verbindliche Auftragsübermittlungen bis zur jeweiligen Betreiber-/Carrier-Freigabe gesperrt.
- Für KREISLAUF bleiben echte Nutzerkonten, produktive Punkte-/Treuhandvorgänge und externe Transaktionen bis zur gesonderten Abnahme und Freigabe gesperrt.

## KI-Council-Sicherheit

Der Legacy-Relay auf `main` ist seit Commit `2e550e73134c12053318c462b0f70c0f53bba8ef` durch `false &&` hart deaktiviert. Der Gateway-Kandidat bleibt zusätzlich durch Workflow- und Runtime-Sperre deaktiviert. Keine Live-Provider-Aufrufe oder Kosten.

## Operative Projektübersicht

| Projekt | Kanonische Quelle | Aktueller bestätigter Fokus / Grenze |
|---|---|---|
| TRAKUNA | [mouzzlii/Pakete-Scanner](https://github.com/mouzzlii/Pakete-Scanner) | Aktuelle öffentliche Android-Quelle. Draft PR #6 enthält den neuen App-Quellbaum; main enthält derzeit noch keinen App-Quellbaum. Mehrfachscan, lokale Sammelliste, Bestätigung und partnerweise Geschäftskunden-Übergabe; keine Sendungsverfolgung und kein Lager. Labels kommen per Android ACTION_SEND zurück und werden über Android Print Framework weitergereicht. Keine reale Drucker-/Carrier-Abnahme. Historisches Repository mouzzlii/Fuck und privates multi-carrier-gateway sind keine Council-Quellziele. |
| KREISLAUF – Menschheitsfamilie | [mouzzlii/Kreislauf](https://github.com/mouzzlii/Kreislauf) | Ein gemeinsames Produkt/eine Plattform: KREISLAUF ist der technische Produktanker, Menschheitsfamilie die Community-Vision („Der Tausch verbindet uns“). Yspertal/B36 bleibt die regionale Pilotphase; spätere Regionen nutzen dieselbe Plattform. Details siehe [konsolidierte Cross-Project-Baseline PR #65](https://github.com/mouzzlii/Kreislauf/pull/65) (Draft, noch nicht gemergt). Preview-Funktionen nicht als Main-/Produktionsabnahme ausgeben; Supabase ist nicht automatisch angebunden. |
| SCAN-PROFIT | [mouzzlii/SCAN-PROFIT](https://github.com/mouzzlii/SCAN-PROFIT) | Version 2.0.66; Release-Dokumentation belegt 155/155 Tests und Vercel READY für den dokumentierten Commit. Direkte aktuelle HTTP-Prüfung und Android-Praxistest bleiben offen. |
| INSERAT-PROFI AI | [mouzzlii/INSERAT-PROFI-AI](https://github.com/mouzzlii/INSERAT-PROFI-AI) | Eigenständige Next.js-PWA; lokale Foto-/Entwurfsverwaltung und optionale serverseitige KI. Keine automatische willhaben-Veröffentlichung oder bestätigte Import-API. |
| CHRONOS | [mouzzlii/CHRONOS](https://github.com/mouzzlii/CHRONOS) | Privates lokales Fotoarchiv, Milestone 0.5. Desktop und Android getrennt; keine Sync-/Produktionsfreigabe. Nicht mit KRONOS 01 verwechseln. |
| KI-Arbeitsplatz | [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz) | Zentrales Agent-/Koordinationsziel. GitHub-main enthält beim Audit nur das v1.0.0-ZIP und .github; kein editierbarer Quellbaum oder funktionierender Android-Agent nachgewiesen. |

Weitere Konzept- und Forschungsstränge (KRONOS 01, KREISLAUF ReFlex/VacMail, VR-SCENT, KREISLAUF AIRLESS und Implosionsmotor) sind in der Projektbaseline aufgeführt. Vertrauliche technische Erfindungsdetails gehören nicht in dieses öffentliche Repository.

## KI-Team und externe Provider

- **Ziel:** ChatGPT koordiniert; Claude, Gemini und Grok können nur nach tatsächlicher Verfügbarkeit, Datenregion, Datenschutz, Sicherheit und Kosten eingesetzt werden. Llama darf bis zum Nachweis einer geeigneten EU-Datenverarbeitung ausschließlich `public`, `synthetic` oder `anonymized` verarbeiten.
- **Legacy-main-Status:** Der direkte Provider-Relay-Code bleibt auf `main`, aber der GitHub-Actions-Job ist seit Commit `2e550e7` durch `false &&` hart deaktiviert. Issue-Kommentare können keine Provider-Aufrufe auslösen.
- **Kandidat:** Draft PR [#63](https://github.com/mouzzlii/Kreislauf/pull/63), Branch `integration/council-relay-mainline`, Mainline über Merge-Commit `06719bb` integriert. Der Kandidat nutzt fünf Vercel-Aliase (GPT, Claude, Gemini, Grok, Llama), Public-only-Quellprüfung, Secret-Redaktion, Modellidentitätsprüfung, feste Pfad-Allowlist und Tagesbudget-Ledger. Llama ist technisch auf `public`, `synthetic` oder `anonymized` begrenzt; eine EU-Inferenzregion ist für Llama nicht bestätigt.
- Strukturierte Tasks erzwingen maximal 420 Sekunden Laufzeit sowie UTF-8-`maxInputBytes` und `maxOutputBytes`; API-Aufrufe nutzen die verbleibende Zeit. Erfolgreiche Antworten werden anhand von `response.model` validiert und mit zurückgeliefertem Providerfeld, Response-ID und numerischen Tokenwerten protokolliert. Das Providerfeld ist kein unabhängiger Regionsnachweis.
- Workflow-`false &&` und Runtime-`RELAY_LIVE_ENABLED = false` (vor Event-Dateizugriff) halten Live-Aufrufe doppelt gesperrt. Keine Provideraufrufe, keine Live-Inferenz und keine Kosten.
- Relay-CI [#46231644742](https://github.com/mouzzlii/Kreislauf/actions/runs/46231644742) und Projekt-Build [#46231644747](https://github.com/mouzzlii/Kreislauf/actions/runs/46231644747) vollständig erfolgreich; synthetische Vertragstests, keine Live-Inferenz.
- PR #58 und PR #60 wurden nach Übernahme ihrer Sicherheitsinhalte in main/PR #63 geschlossen. PR #62 bleibt Draft und enthält noch eine zusätzliche Runtime-Sperre für den alten main-Relay.
- Die private KI-Arbeitsplatz-Quelle bleibt vom externen Council ausgeschlossen. Die strukturierte Task-Route unterstützt derzeit nur KI-ARBEITSPLATZ und kann TRAKUNA-PR #6 noch nicht anfordern. Der Kandidat enthält jetzt fünf unabhängige Erstanalysen, fünf gegenseitige Gegenprüfungen und eine GPT-Synthese (bis zu elf Aufrufe je Debatte); alle Live-Sperren bleiben aktiv.
- Der Vercel-Check war in einem früheren Lauf wegen des Free-Tier-Limits fehlgeschlagen. Kein Deployment und kein Upgrade.
- Zusatzbudget bleibt 0 EUR; eine anbieterübergreifende monetäre Hard-Cap und belegte EU-Routen für GPT/Gemini/Grok/Llama fehlen weiterhin. Die gegenseitige Peer-Review-Runde ist im Draft implementiert, aber nicht live getestet. Details: [COUNCIL_LIVE_STATUS.md](COUNCIL_LIVE_STATUS.md).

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


## Council Relay – Integrationszweig PR #63 (27.11.2026)

- Draft PR [#63](https://github.com/mouzzlii/Kreislauf/pull/63) portiert die Gateway-Relay-Module und Vertragstests auf einen sauberen Integrationszweig. Der Branch wurde jetzt mit dem aktuellen `main`-Stand `8d90ae2b540c03a316d6b9ae39051c22605f736a` als zweitem Merge-Elternteil abgeglichen; die vier neueren Mainline-Dokumentationsänderungen bleiben erhalten.
- Enthalten sind feste Gateway-Aliase für GPT, Claude, Gemini und Grok, Interop-Envelope, Ledger, Provider-Adapter, Public-only-Quellkontext, Secret-Redaktion und Parser samt Tests.
- Die CI-Läufe #369 (Relay CI) und #1273 (KREISLAUF Build/Test) waren auf dem vorherigen Branch-Head `50dc729c3e9de06a201548df76d502c1be948e47` erfolgreich. Für den neuen Merge-Commit ist eine erneute CI-Prüfung erforderlich; die alten Ergebnisse gelten nicht automatisch für ihn.
- Das Live-Gate im Issue-Comment-Workflow bleibt technisch deaktiviert (`false && ...`). Keine Provider-Aufrufe, keine Inferenzkosten, keine echten Council-Antworten. Llama bleibt ausgeschlossen.
- Vercel-Preview/Deployment bleibt vom Status `build-rate-limit` blockiert. Kein Deployment ausgelöst.
- PR #63 bleibt Draft und ungemergt. PR #38 bleibt unverändert offen und wird wegen seiner starken Divergenz nicht blind integriert.


## Portfolio checkpoint – 01.12.2026

| Projekt | Verifizierter Stand | Freigabeblocker / nächster sicherer Schritt |
|---|---|---|
| INSERAT-PROFI AI | [PR #6](https://github.com/mouzzlii/INSERAT-PROFI-AI/pull/6), Draft. Vollständige CI: 14/14 Tests, ESLint und Produktionsbuild bestanden; Vercel-Preview für den geprüften Code-Stand READY. | Manueller Android-/Browser-End-to-End-Test mit echten Vergleichsdaten fehlt; kein Merge/Production-Promotion. |
| TRAKUNA 2.0 | [PR #36](https://github.com/mouzzlii/Fuck/pull/36), Draft. `versionCode 57`, Originalscan getrennt verschlüsselt, alter Vier-Feld-Batch-Codec lesbar; 8/8 isolierte Parser-Smokechecks bestanden und Regressionstest für die vier gemeldeten Codes ergänzt. [PR #40](https://github.com/mouzzlii/Fuck/pull/40) wurde in `main` übernommen (Commit `b6c7227`), PR-CI-Trigger ist jetzt vorhanden. | Noch kein Android-/Gradle-Build auf PR #36; trotz aktivem PR-Trigger wurde für den aktuellen Head noch kein Actions-Lauf geliefert. Automatische Carrier-Zuordnung bleibt bewusst außerhalb dieses Minimal-PR; Partnerwahl ist ausdrücklich manuell. v1.x-`ShipmentStore` wird nicht migriert; keine Installation über wichtige Bestandsdaten. |
| KI-Council | [PR #63](https://github.com/mouzzlii/Kreislauf/pull/63), Draft. Fünf Aliase (GPT, Claude, Gemini, Grok, Llama), fünf unabhängige Analysen, fünf Peer-Reviews und GPT-Synthese; Relay-CI #443 und allgemeiner Build/Test #1448 erfolgreich für den geprüften Code-Stand. | Live-Gates bleiben aus; keine Provider-Aufrufe. Llama nur public/synthetic/anonymized. Keine monetäre Hard-Cap und keine EU-Inferenzregion für GPT/Gemini/Grok/Llama nachgewiesen. |
| KI-Arbeitsplatz | [PR #1](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/1), Draft. Lokale Outbox ohne Netzwerktransport oder API-Aufrufe. | Head 355 Commits voraus / 187 hinter `main`; aktuelle CI #411/#291 ohne ausgeführte Schritte; kein Windows-/PowerShell-Laufzeitnachweis. Private Workspace-Inhalte bleiben lokal. |

**Portfolio-Regel:** Keine dieser Draft-Änderungen wurde in `main` übernommen. Kein Live-Modellaufruf, keine echte Paketaktion und keine Produktionseinführung wurde behauptet. Andere Projekte aus dem Portfolio sind in diesem Checkpoint nicht neu auditiert; ihr früherer Status bleibt unverändert, bis er erneut technisch geprüft wurde.
