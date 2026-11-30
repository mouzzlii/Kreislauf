# Gemeinsame Projektsteuerung

**Stand:** 29.11.2026

Diese Datei ist die kurze operative Koordinationsseite für die Projektfamilie. Die globale Arbeitsverfassung ist ausschließlich [MAINPROMPT 2.2.5](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/MAINPROMPT.md). Die chatbasierte Projekt- und Entscheidungsreferenz liegt in [CHAT-PROJECT-BASELINE.md](CHAT-PROJECT-BASELINE.md); sie bündelt bestätigte Ziele, Repository-Zuordnungen, Statusgrenzen und offene Punkte. Die folgenden Regeln sind zusätzliche Projektfamilien-Vorgaben, keine zweite globale Arbeitsverfassung.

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
| KREISLAUF – Menschheitsfamilie | [mouzzlii/Kreislauf](https://github.com/mouzzlii/Kreislauf) · [gemeinsame Baseline](KREISLAUF-MENSCHHEITSFAMILIE/PROJECT_BASELINE.md) | Demo-/Entwicklungsbasis. Marktplatz, Tausch, Punkte, inseratgebundene Nachrichten, Moderation und Treuhand-Zielbild. Preview-Funktionen nicht als Main-/Produktionsabnahme ausgeben; Supabase ist nicht automatisch angebunden. |
| SCAN-PROFIT | [mouzzlii/SCAN-PROFIT](https://github.com/mouzzlii/SCAN-PROFIT) | Version 2.0.66; Release-Dokumentation belegt 155/155 Tests und Vercel READY für den dokumentierten Commit. Direkte aktuelle HTTP-Prüfung und Android-Praxistest bleiben offen. |
| INSERAT-PROFI AI | [mouzzlii/INSERAT-PROFI-AI](https://github.com/mouzzlii/INSERAT-PROFI-AI) | Eigenständige Next.js-PWA; lokale Foto-/Entwurfsverwaltung und optionale serverseitige KI. Keine automatische willhaben-Veröffentlichung oder bestätigte Import-API. |
| CHRONOS | [mouzzlii/CHRONOS](https://github.com/mouzzlii/CHRONOS) | Privates lokales Fotoarchiv, Milestone 0.5. Desktop und Android getrennt; keine Sync-/Produktionsfreigabe. Nicht mit KRONOS 01 verwechseln. |
| KI-Arbeitsplatz | [mouzzlii/KI-Arbeitsplatz](https://github.com/mouzzlii/KI-Arbeitsplatz) | Zentrales Agent-/Koordinationsziel. GitHub-main enthält beim Audit nur das v1.0.0-ZIP und .github; kein editierbarer Quellbaum oder funktionierender Android-Agent nachgewiesen. |

Weitere Konzept- und Forschungsstränge (KRONOS 01, KREISLAUF ReFlex/VacMail, VR-SCENT, KREISLAUF AIRLESS und Implosionsmotor) sind in der Projektbaseline aufgeführt. Vertrauliche technische Erfindungsdetails gehören nicht in dieses öffentliche Repository.

## KI-Team und externe Provider

- **Ziel:** ChatGPT koordiniert; Claude, Gemini und Grok können nur nach tatsächlicher Verfügbarkeit, Datenregion, Datenschutz, Sicherheit und Kosten eingesetzt werden. Llama bleibt bis zum Nachweis einer geeigneten EU-Datenverarbeitung ausgeschlossen.
- **Legacy-main-Status:** Der direkte Provider-Relay-Code bleibt auf `main`, aber der GitHub-Actions-Job ist seit Commit `2e550e7` durch `false &&` hart deaktiviert. Keine Issue-Kommentare können Provider-Aufrufe auslösen.
- **Kandidat:** Draft PR [#63](https://github.com/mouzzlii/Kreislauf/pull/63), Branch `integration/council-relay-mainline`, Head `af2b972fc4d443adaa3252d786ca45ce324cea3a`; Mainline über Merge-Commit `06719bb` integriert, 47 ahead / 0 behind. PR bleibt Draft und ungemergt.
- Der Kandidat nutzt vier Vercel-Aliase (GPT, Claude, Gemini, Grok), Public-only-Quellprüfung, Secret-Redaktion, Modellidentitätsprüfung, feste Pfad-Allowlist und Budget-Ledger. Workflow-`false &&` und Runtime-`RELAY_LIVE_ENABLED = false` halten Live-Aufrufe doppelt gesperrt.
- Relay-CI [#46230933255](https://github.com/mouzzlii/Kreislauf/actions/runs/46230933255) und Projekt-Build [#46230933257](https://github.com/mouzzlii/Kreislauf/actions/runs/46230933257) waren auf Merge-Commit `06719bb` vollständig erfolgreich. Synthetische Vertragstests, keine Live-Inferenz.
- PR #58 dupliziert die inzwischen auf main vorhandene Workflow-Sperre. PR #62 ergänzt eine Runtime-Sperre für den alten Relay, ist aber noch Draft; der Kandidaten-Relay in PR #63 hat eine eigene Runtime-Sperre.
- Die private KI-Arbeitsplatz-Quelle bleibt vom externen Council ausgeschlossen. Die strukturierte Task-Route unterstützt derzeit nur KI-ARBEITSPLATZ und kann TRAKUNA-PR #6 noch nicht anfordern.
- Der Vercel-Check war in einem früheren Lauf wegen des Free-Tier-Limits fehlgeschlagen. Kein Deployment und kein Upgrade.
- Zusatzbudget bleibt 0 EUR; keine Provider-Aufrufe, keine Live-Debatte und keine Kosten. Eine harte monetäre Kostenobergrenze, belegte EU-Routen für GPT/Gemini/Grok und eine unabhängige Peer-Review-Runde fehlen weiterhin. Details: [COUNCIL_LIVE_STATUS.md](COUNCIL_LIVE_STATUS.md).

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


## Portfolio-Update 30.11.2026

- Die kanonische globale Arbeitsverfassung auf privatem `mouzzlii/KI-Arbeitsplatz/main` ist **MAINPROMPT 2.2.5**. Ältere Versionsangaben in historischen Abschnitten sind als Historie zu lesen.
- **DOUBLE-YOU** ist als Dachplattform beschlossen: eigenständige Fach-Apps, gemeinsame ID (Google-Anmeldung gewünscht), ein Abo, appübergreifendes Sharing, Berechtigungen und Abrechnung. Noch nicht implementiert.
- **TRAKUNA:** PR #20 CI erfolgreich; PR #19 Beta-CI scheiterte zunächst an Android Lint. Fix am PR-Branch commit `e11cd07209cc96a3f8e78a3b910e810d576bc9f0`, erneute CI-Abnahme offen. PR #18 GLS-/DPD-Matrix ohne aktuellen Head-CI-Nachweis. Kein physischer Portal-/Druckertest.
- **KREISLAUF:** PR #65 Portfolio-/Produktbaseline Draft; PR #63 Council-Kandidat Draft, Code-CI erfolgreich, Live-Aufrufe doppelt deaktiviert, Zusatzbudget 0 EUR. PR #68 Netlify-Adapter isoliert CI-geprüft, kein Produktionsdeploy oder OAuth-/DB-Ende-zu-Ende-Nachweis. Vercel bleibt unverändert.
- **RE:SOURCE/BIO-PRINT/BIO-ABSORBER:** Materialherstellung, Recyclingverbesserung und Verwertung sämtlicher Reststoffströme sind gleichwertige Projektpfeiler; vollständige Material- und Stoffstrominventur ist Forschungsgrundlage.
- **CHRONOS:** Windows-Backup bleibt bis DACL-/Read-back-Verifikation gesperrt. **SCAN-PROFIT:** Preisvergleich manuell; keine Live-Preise. **BOOK YOUR COOK:** PR #2 Draft, keine Live-Zahlungsänderung. **JOBPLATTFORM AT:** österreichweit, Priorität A.
- Dieser Stand ist eine Dokumentationsaktualisierung im PR-Branch; `main`, Produktionsdienste, Secrets und Daten wurden nicht verändert.
