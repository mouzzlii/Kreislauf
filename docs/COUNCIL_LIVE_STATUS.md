# KI-Council – Live- und Integrationsstatus

> Die datierten Einträge sind ein Verlauf. Der neueste Abschnitt am Dokumentende (01.12.2026) ist der maßgebliche aktuelle Stand und ersetzt ältere Kandidatenbeschreibungen, soweit sie widersprechen.

**Code-Read-back:** 29.11.2026, 06:00 Europe/Vienna · **Gateway-Konfigurations-Read-back:** 27.11.2026  
**Zweck:** Nachweisbare Übersicht der tatsächlich verfügbaren Council-Instanzen, Modellkonfigurationen, Aufrufwege, Datenschutzgrenzen und Kostenkontrollen. Keine Zugangsdaten, Tokens oder Secrets eintragen.

## Tatsächlicher Status

| Instanz | Konfiguration | Aktiver Aufrufweg in `main` | Live-Inferenz |
|---|---|---|---|
| ChatGPT / GPT | ChatGPT-Sitzung verfügbar; Vercel-Alias `vmc/council-gpt` → `openai/gpt-5` aktiv | Der GitHub-Relay verwendet derzeit direkt OpenAI Responses API, nicht den Vercel-Alias | Keine neue externe Inferenz in dieser Prüfung |
| Claude | Vercel-Alias `vmc/council-claude` → `anthropic/claude-sonnet-4.6` aktiv | Der GitHub-Relay verwendet derzeit direkt Anthropic Messages API | Nicht nachgewiesen |
| Gemini | Vercel-Alias `vmc/council-gemini` → `google/gemini-3-flash` aktiv | Im aktiven `main`-Relay nicht eingebunden | Nicht nachgewiesen |
| Grok | Vercel-Alias `vmc/council-grok` → `spacexai/grok-4.7` aktiv | Im aktiven `main`-Relay nicht eingebunden | Nicht nachgewiesen |
| Llama | Vercel-Alias `vmc/council-llama` → `meta/llama-4-maverick` aktiv | Der aktive `main`-Relay unterstützt alternativ einen separaten Llama-HTTPS-Host, nicht diesen Vercel-Alias | Nicht nachgewiesen |
| Meta Muse | Kein Vercel-Alias für Muse in der aktuellen Fünferliste | Der aktive `main`-Relay unterstützt alternativ die Meta Model API | Nicht nachgewiesen |
| Lokaler PC / Offline-Node | Windows-SSH-Einrichtung wurde vorbereitet; aktueller Host-Fingerprint-/Android-Verbindungstest steht aus | Kein bestätigter Fernzugriff | Nicht erreichbar/verifiziert |

**Wichtig:** Ein aktiver Modell-Alias, ein vorhandener Schlüssel, ein Deployment, eine Konfigurationsabfrage oder ein erfolgreicher Build beweist keine Modell-Inferenz. Für keines der externen Modelle wird hier ein Live-Aufruf behauptet.

## Verifizierte Vercel-AI-Gateway-Konfiguration

Am 27.11.2026 wurden die fünf Virtual Models einzeln read-only abgerufen:

- Alle fünf Aliase sind aktiv.
- Bei allen fünf ist `zeroDataRetention=true` und `disallowPromptTraining=true` gespeichert.
- **Claude:** Provider ausschließlich Bedrock und Vertex Anthropic; beide explizit auf EU-Zone konfiguriert.
- **GPT, Gemini und Grok:** in den gespeicherten Alias-Konfigurationen ist keine explizite EU-Inferenzregion festgelegt.
- **Llama:** Bedrock ist als Provider eingeschränkt, aber eine EU-Inferenzregion ist nicht bestätigt. Daher ausschließlich öffentliche, synthetische oder anonymisierte Daten; keine privaten Projektquellen, personenbezogenen Daten, Zugangsdaten oder vertraulichen Inhalte.
- Die ZDR-/No-Training-Angaben beschreiben die gespeicherte Gateway-Konfiguration. Sie ersetzen keine Prüfung des tatsächlichen Provider-Routings bei einem Live-Aufruf.

## Tatsächliche Relay-Lücke auf `main`

Der historische Workflow `.github/workflows/ai-team-communication.yml` und `scripts/ai-team-relay.mjs` enthalten weiterhin aktuell:

1. OpenAI direkt über die Responses API,
2. Claude direkt über die Anthropic Messages API,
3. wahlweise Meta Muse oder Llama als dritten Provider,
4. OpenAI direkt für die abschließende Synthese.

Der Workflow übergibt **kein** `AI_GATEWAY_API_KEY`; der Legacy-Job ist seit Commit `2e550e73134c12053318c462b0f70c0f53bba8ef` auf Job-Ebene durch `false &&` deaktiviert. Die fünf Vercel-Virtual-Model-Aliase werden von `main` nicht aufgerufen. Gemini und Grok sind dort keine auswählbaren Council-Mitglieder. Der aktuelle Gateway-Kandidat ist Draft PR #63. Der Branch wurde mit Merge-Commit `06719bb` auf den aktuellen mainline-Stand integriert. Seit diesem Merge betreffen die zusätzlichen Commits nur Dokumentationskorrekturen. Er bleibt wegen fehlender Kosten-Hard-Cap, nicht belegter EU-Routen und fehlender ausdrücklicher Aktivierungsfreigabe ungemergt. Der ältere PR #38 ist nicht die Integrationslinie.


## Kandidatenstand im Draft PR #63

- [PR #63](https://github.com/mouzzlii/Kreislauf/pull/63), Branch integration/council-relay-mainline, Mainline-Merge `06719bb`: vier feste Gateway-Aliase (GPT, Claude, Gemini, Grok), Modellidentitätsprüfung, Public-only-Quellprüfung, Secret-Redaktion, feste Quellpfad-Allowlist, vertrauenswürdiger Tagesbudget-Ledger, per-Task-Laufzeit-/UTF-8-Eingabe-/Ausgabegrenzen und Audit der zurückgelieferten Modell-/Provider-/Response-ID-/Token-Metadaten.
- **Doppelte Live-Sperre bleibt aktiv:** Workflow-Bedingung false && und Runtime-Konstante RELAY_LIVE_ENABLED = false. Kein Provideraufruf, keine Live-Inferenz und keine Kosten.
- PR #63 ist offen und Draft, auf dem aktuellen mainline-Stand aufgebaut; die Mainline-Historie ist integriert. PR bleibt Draft; kein Merge nach main und kein Deployment.
- GitHub Actions [Relay-CI #46231644742](https://github.com/mouzzlii/Kreislauf/actions/runs/46231644742) und [Projekt-Build #46231644747](https://github.com/mouzzlii/Kreislauf/actions/runs/46231644747) vollständig erfolgreich auf dem aktuellen Kandidatenstand einschließlich Task-Budgets und Antwortmetadaten-Audit. Die Laufzeit-/Byte-Grenzen sind keine monetäre Kostenobergrenze.
- Llama und Meta Muse sind in diesem Kandidaten-Relay nicht enthalten. Llama bleibt ausgeschlossen, bis ein geeigneter EU-Datenpfad nachgewiesen ist.
- TRAKUNA ist auf das öffentliche Repository mouzzlii/Pakete-Scanner korrigiert. Das dortige main enthält derzeit noch keinen Android-App-Quellbaum; der aktuelle App-Stand liegt in Draft PR #6. Eine Quellprüfung dieses Stands benötigt einen fest gepinnten öffentlichen Commit. Die strukturierte Task-Route ist derzeit noch auf KI-ARBEITSPLATZ beschränkt; eine TRAKUNA-Taskroute ist nicht implementiert.
- Die private KI-Arbeitsplatz-Quelle bleibt ausdrücklich vom externen Council ausgeschlossen.

## Credential- und Kostenstatus

- Im Vercel-Projekt `collective-intelligence-council` existiert `AI_GATEWAY_API_KEY` als Sensitive-Variable ausschließlich für **Preview** und **Development**. Sie ist nicht für Production hinterlegt und wird nicht automatisch an GitHub Actions übertragen.
- Der Schlüsselwert wurde nicht abgerufen. Keine Secrets wurden gelesen, kopiert oder verändert.
- Das Vercel-Projektbudget beträgt **5 USD monatlich**, zuletzt gemeldeter Verbrauch **0 USD**. Das Sieben-Tage-Usage-Fenster vom 20.11. bis 27.11.2026 enthielt **0 Requests** und keine Kosten.
- **Das 5-USD-Budget ist keine harte Kostenobergrenze:** Laut aktueller Vercel-Dokumentation wird die Budgetprüfung vor jedem Request durchgeführt, aber ein Request, der die Grenze überschreitet, kann noch abgeschlossen werden. Die Gesamtausgaben können daher leicht über dem Budget liegen. Quelle: https://vercel.com/docs/ai-gateway/observability-and-spend/budgets
- Die Eingabe-/Ausgabelimits und das Tageskontingent des GitHub-Relays sind ebenfalls keine garantierte monetäre Obergrenze.
- MAINPROMPT 2.2.2 setzt Zusatzbudget standardmäßig auf **0 EUR** und Live-Council auf AUS. Die Job-Level-Hard-Disable-Änderung ist bereits auf `main` (Commit `2e550e7`). PR #58 und PR #60 wurden nach Übernahme ihrer Sicherheitsinhalte in main/PR #63 geschlossen. PR #62 bleibt Draft und enthält noch eine zusätzliche Runtime-Sperre für den alten main-Relay; diese ist noch nicht auf main. Der alte Workflow-Job bleibt dennoch gesperrt. Deshalb wurden keine Provider-Aufrufe ausgelöst. Die bestehende 5-USD-Konfiguration ist keine zusätzliche Nutzerfreigabe.

## Sicherheits- und Datenschutzgrenzen

- Keine kostenpflichtigen Modell-/API-Aufrufe ohne ausdrückliche Budgetfreigabe.
- Kein Versand vertraulicher, personenbezogener, Zahlungs- oder Zugangsdaten an Modelle ohne nachgewiesene zulässige Datenverarbeitung und Region.
- Llama bleibt auf öffentliche, synthetische oder anonymisierte Daten beschränkt, solange keine geeignete EU-Verarbeitung nachgewiesen ist.
- Ein Gateway-Schlüssel für GitHub Actions müsste separat und minimal berechtigt als GitHub Actions Secret eingerichtet werden. Niemals Schlüssel in Chats, Issues, Quellcode, Logs oder Dokumentation schreiben.
- Keine Modellantworten, Peer-Reviews oder Council-Durchläufe als erfolgt ausgeben, bevor die tatsächlichen Requests und Antworten mit Provider-/Modellmetadaten belegt sind.



## PR #38 – Gateway-Branch, Sicherheitskorrekturen und CI-Nachweis (27.11.2026)

- Draft PR [#38](https://github.com/mouzzlii/Kreislauf/pull/38) enthält den gemeinsamen Vercel-AI-Gateway-Aufrufweg für die vier fest allowlisteten Aliase GPT, Claude, Gemini und Grok. Der aktive `main`-Relay oben bleibt davon unberührt und verwendet weiterhin die zuvor dokumentierten direkten Provider-Clients.
- **Aktueller PR-Head:** `78f83010f08feb7b7434b9fdec351f0f8772a684` (Dokumentations-Commit nach dem geprüften Parser-Code-Head `290a6ef9073573fcdde2083a00e3d98effe72881`).
- **Erfolgreiche synthetische Relay-CI:** Run [46032713685](https://github.com/mouzzlii/Kreislauf/actions/runs/46032713685) auf exakt diesem Head (nachfolgender Dokumentations-Commit). Alle Schritte erfolgreich: Syntax, Task-Envelope (17 Tests), Ledger (6), Source-Context (12), Gateway-Provider-Verträge (4), Parser/Integration (2) und Projekt-/Tagesbudgetprüfung. Insgesamt 42 Node-Tests bestanden, 0 fehlgeschlagen. Beide Workflows verwenden verifizierte unveränderliche Commit-SHAs für `actions/checkout` v7 und `actions/setup-node` v6.
- Vercel-Preview-Check auf dem PR-Head ist wegen `build-rate-limit` fehlgeschlagen; keine aktuelle Preview-Bereitstellung daraus ableiten.
- PR #38 bleibt Draft und ungemergt. Der Branch ist gegenüber `main` deutlich divergiert; GitHub meldet `mergeable=false`. Ahead-/Behind-Zahlen ändern sich mit jedem Main-Commit und müssen unmittelbar vor einer kontrollierten Konsolidierung neu ermittelt werden. Keine Integration ohne erneute vollständige Prüfung.

## Sicherheitsreview des Gateway-PR #38 – korrigierter Stand (27.11.2026)

1. **Private Repository-Inhalte – auf PR-Branch technisch gesperrt, nicht in main:** Ein vorheriger Review hatte festgestellt, dass private Quelltexte als `internal` an alle vier Modelle gelangen könnten. Das wurde im aktuellen PR-Branch korrigiert:
   - Vor dem Lesen von README, Dateibaum oder Quelltext wird GitHub-Metadatenfeld `visibility` geprüft. Zulässig ist nur `visibility=public` zusammen mit `private=false`; private, interne oder unbekannte Sichtbarkeit wird fail-closed abgewiesen.
   - Auch der kanonische Primärkontext muss öffentlich sein. Ein sekundäres privates Repository kann die Primärprüfung nicht erfüllen und liefert keinen Quelltext.
   - Task-Envelopes akzeptieren nur `public`, `synthetic` oder `anonymized`; `internal`, `confidential`, `personal` und `secret` werden abgewiesen. Auch freie `/ai-team debate`-Aufträge benötigen direkt nach dem Doppelpunkt `[public]`, `[synthetic]` oder `[anonymized]`; fehlende/andere Klassifikationen werden vor Quellkontext, Budgetreservierung und Provider-Aufruf gestoppt.
   - Diese Prüfung erfolgt vor Tagesbudgetreservierung und Provider-Aufrufen. Das private Repository `mouzzlii/KI-Arbeitsplatz` wird daher nicht gelesen; der strukturierte Task-Eingang ist für dessen aktuellen privaten Quellstand nicht operativ nutzbar.
   - Die Tests prüfen öffentliche/private/interne/unbekannte Metadaten, fehlende Sichtbarkeit, Datenklassifikation und die Reihenfolge der Metadatenprüfung vor README-/Tree-/Dateizugriff. Relay-CI Run 46031375856 ist auf dem exakten PR-Head grün.
2. **Modell-/Endpoint-Identität weiterhin offen:** `askCouncilModel` extrahiert nur Antworttext. Provider, tatsächliches Modell, Endpoint/Route und Request-ID werden nicht anhand von Antwortmetadaten gespeichert und geprüft. Ein späterer Live-Status wäre damit noch nicht belastbar nachweisbar.
3. **Harter monetärer Kostenstopp weiterhin offen:** Das Relay nutzt einen manuellen booleschen Freigabeschalter, maximal zwei Debatten pro UTC-Tag und begrenzte Ausgabetokens. Eine verifizierte Preisobergrenze und atomare monetäre Budgetreservierung fehlen. Das Vercel-Projektbudget von 5 USD ist ein Soft Cap und erfüllt den 0-EUR-Standard des MAINPROMPT 2.2.2 nicht.
4. **Council-Peer-Review weiterhin offen:** GPT, Claude, Gemini und Grok erstellen getrennte Erstanalysen; danach erstellt GPT die Synthese. Eine echte unabhängige Peer-Review-Runde, in der die anderen Modelle die Erstanalysen kritisch gegeneinander prüfen, ist noch nicht implementiert.
5. **Harte Aktivierungssperre:** `.github/workflows/ai-team-communication.yml` enthält ein explizites `false &&`-Gate. Auch vorhandene Secrets oder `AI_TEAM_BUDGET_CONFIRMED=true` können keinen Provider-Aufruf auslösen, solange dieses Gate nicht nach Kostenkontrolle und ausdrücklicher Freigabe bewusst entfernt wird.
6. **Integrationsrisiko:** PR #38 bleibt Draft. Der Branch liegt 146 Commits vor und 79 hinter `main`; GitHub meldet `mergeable=false`. Kein Merge oder automatisches Update dieses Branches.

**Nachweisgrenze:** Run 46031375856 belegt ausschließlich synthetische Tests des Relay-Codes auf dem genannten PR-Head. Es gab keinen Gateway-Request, keine Modell-Inferenz, keine Providerantwort, kein Peer-Review und keine Kosten. Der Vercel-Preview-Check bleibt wegen `build-rate-limit` fehlgeschlagen. Alle vier Virtual Models sind konfiguriert; Konfiguration ist kein Live-Council.

## Nächste sichere Schritte

1. Gateway-Adapter und unabhängige Erstanalysen für GPT, Claude, Gemini und Grok auf einem frischen Branch von aktuellem `main` synthetisch implementieren und testen; Llama aus privaten Projektkontexten ausschließen.
2. Vor jeder Live-Nutzung eine echte, nicht überschreitbare Kostenkontrolle festlegen. Das bestehende Vercel-Soft-Cap reicht dafür allein nicht.
3. Datenklassen und zulässige Provider-Regionen pro Modell festlegen; bis dahin keine privaten Projektquellen an nicht nachweislich geeignete Routen senden.
4. Gateway-Credential für GitHub Actions nur durch den Kontoinhaber in GitHub Secrets hinterlegen; niemals aus Vercel auslesen oder im Chat übertragen.
5. Erst nach ausdrücklicher Budgetfreigabe einen minimalen synthetischen Live-Test durchführen und jede Modellantwort getrennt dokumentieren.

## Verbindliche Statusbegriffe

- **Geplant:** vorgesehen, aber noch nicht umgesetzt.
- **Konfiguriert:** Einstellungen/Alias vorhanden; Inferenz nicht nachgewiesen.
- **Aufrufweg implementiert:** Route/Adapter vorhanden; Live-Aufruf nicht nachgewiesen.
- **Live-Aufruf getestet:** tatsächlicher Aufruf und Antwort mit Zeit, Modellkennung und redigiertem Nachweis dokumentiert.
- **Unabhängig geprüft:** tatsächlicher Review durch eine andere Instanz oder einen reproduzierbaren unabhängigen Prüfweg.
- **Council-Durchlauf nachgewiesen:** mindestens zwei unabhängige Modellantworten sowie tatsächliche Gegenprüfung und Synthese dokumentiert.
- **Blockiert / nicht verfügbar:** konkrete fehlende Berechtigung, Schnittstelle, Kostenfreigabe, Regionseignung oder anderer Blocker benannt.



## KI-Arbeitsplatz PR #12 – aktueller Nachtrag (27.11.2026)

- Draft PR [#12](https://github.com/mouzzlii/KI-Arbeitsplatz/pull/12), Branch `feat/offline-council-workbench`, Head `8498028a621126382e74044d5f586b028f4e18e1`; offen, Draft, ungemergt. 18 Dateien geändert; Branch-Vergleich gegenüber `main`: 106 Commits voraus, 38 zurück; GitHub meldet `mergeable=false`. Kein Merge.
- Serverseitiger Orchestrator verlangt jetzt zusätzlich zum atomaren Reservierer einen injizierten `settleBudget()`-Dienst. Vor sicherem Nicht-Dispatch kann freigegeben werden; nach möglichem Provider-Dispatch bleibt das Budget `pending_reconciliation`, bis vertrauenswürdige Usage-Reconciliation erfolgt. Persistente Transaktion, Crash-Recovery und Usage-Abgleich sind weiterhin nicht implementiert.
- HTTP-Handler ordnet `budget_settlement_failed` jetzt HTTP 503 statt HTTP 409 zu. Der neue synthetische Regressionstest ist Teil des Quellstands.
- Exakte Quellzählung: 22 Orchestrator- und 16 HTTP-Testfälle. Für Head `8498028a621126382e74044d5f586b028f4e18e1` liefert die GitHub-Abfrage keinen Actions-Lauf; der neue Test wurde daher nicht als ausgeführt bestätigt. Commit-Status enthält nur den fehlgeschlagenen Vercel-Check.
- Vercel-Bot-Kommentare melden ausdrücklich `api-deployments-free-per-day` und mehr als 100 Deployments in 24 Stunden. Das Tageslimit ist damit als aktueller Deployment-Blocker belegt. Keine weiteren Deployments und kein Upgrade ohne ausdrückliche Freigabe.
- Keine Provideradapter, echte Modellaufrufe, Produktionsroute, echte Auth-/CSRF-/Audit-/Budgetdienste, Browser-/Android-Abnahme oder Live-Council-Synthese. Keine Kosten und keine Secrets.


## Council Relay PR #63 – Präzisionshärtung (28.11.2026)

- Aktueller Draft: [PR #63](https://github.com/mouzzlii/Kreislauf/pull/63), Branch `integration/council-relay-mainline`, Head `74cb0230a98a549a622d2aeea2eea8aa01d70044`; 27 Commits, 14 Dateien, offen, Draft, ungemergt. GitHub meldet derzeit `mergeable=true`.
- Ergänzt wurde eine **zweite, unabhängige Runtime-Sperre**: `RELAY_LIVE_ENABLED = false`. Sie steht am Anfang von `main()` und beendet den Prozess, bevor Event-Daten gelesen, GitHub kontaktiert, das Tageskontingent reserviert oder ein Provider aufgerufen wird. Die bereits vorhandene Workflow-Sperre `false && ...` bleibt zusätzlich bestehen. Ein boolescher Budget-Schalter kann keine der beiden Sperren übersteuern.
- Ein Regressionstest prüft die Reihenfolge: Runtime-Sperre vor Umgebungsprüfung und Event-Lesen. Die Einrichtungsdokumentation beschreibt beide Sperren.
- Read-back der drei geänderten Dateien bestätigt die Runtime-Konstante, den frühen Abbruch, die Regressionstest-Assertion und die Dokumentation.
- Die vorherigen grünen Relay-/Build-Läufe gehören zum älteren Head `398ccfb48b21c5ab385409712620158177fc8591`; sie werden **nicht** auf den neuen Head übertragen. Für `74cb0230a98a549a622d2aeea2eea8aa01d70044` liegt derzeit kein neuer GitHub-Actions-Lauf vor. Der aktuelle Commit-Status enthält einen fehlgeschlagenen Vercel-Check (`build-rate-limit`). Die neuen Tests gelten daher als **nicht ausgeführt / nicht bestätigt**.
- Die CI-Änderung wurde nicht durch einen Live-Provider-Test ergänzt. Keine Gateway-/Provider-Aufrufe, keine Modellantworten, keine Secrets gelesen oder geändert, keine Kosten, kein Deployment und kein Merge.
- Weiterhin offen vor jeder späteren Aktivierung: tatsächliche Antwort-/Modell-/Provideridentität verifizieren, unabhängige Peer-Review-Runde implementieren, harten numerischen anbieterübergreifenden Kostenstopp samt atomarer Reservierung und Reconciliation nachweisen sowie Datenschutz-/PII- und EU-Routenfragen klären. Der Council bleibt deshalb deaktiviert.


## Council Relay PR #63 – parallele Erstanalysen und abschließende CI (28.11.2026)

- Code- und Teststand: Commit `4542cc9b9cb5caa0115d4b947730fc5f77be3276` auf Draft-PR [#63](https://github.com/mouzzlii/Kreislauf/pull/63).
- Die vier unabhängigen Erstanalysen (GPT, Claude, Gemini, Grok) werden jetzt parallel mit `Promise.allSettled` gestartet. Jede erhält denselben ursprünglichen Auftrag und denselben begrenzten Quellkontext; keine Erstinstanz erhält die Antworten der anderen. Die Synthese startet erst, wenn alle vier Aufrufe abgeschlossen sind. Fehler werden ausgewertet, bevor eine Synthese erstellt wird. Die Zahl der Modellaufrufe bleibt unverändert; es wurde keine zusätzliche Review-Runde hinzugefügt.
- Ein Regressionstest prüft die parallele Erstphase und deren Abschluss vor der Synthese. Der erste Lauf deckte eine veraltete Testannahme aus der vorherigen seriellen Implementierung auf; die Testassertion wurde angepasst und anschließend erneut ausgeführt.
- **Relay CI #379** ([Run 46140477269](https://github.com/mouzzlii/Kreislauf/actions/runs/46140477269)): erfolgreich auf dem Code-/Test-Commit `4542cc9b9cb5caa0115d4b947730fc5f77be3276`. JavaScript-Syntax, Task-Envelope, Ledger, Source-Context, Gateway-Verträge, Parser sowie Projektzuordnung/Tageslimit erfolgreich.
- **KREISLAUF Build & Tests #1294** ([Run 46140477327](https://github.com/mouzzlii/Kreislauf/actions/runs/46140477327)): erfolgreich auf demselben Commit. Abhängigkeiten, TypeScript-Prüfung, automatisierte Tests, Code-Qualität und Produktions-Build erfolgreich.
- Der vorherige CI-Fehllauf auf Commit `2b65c1a2649594dd7fd6303c844c06e7e5beebe0` war eine fehlerhafte statische Testannahme nach der Parallelisierung, kein nachgewiesener Produktivfehler. Der Test wurde korrigiert; beide finalen Läufe auf `4542cc9...` sind erfolgreich.
- Der Vercel-Status bleibt wegen `build-rate-limit` fehlgeschlagen. Kein Deployment, Upgrade oder kostenpflichtiger Retry.
- Die beiden Live-Sperren bleiben aktiv: Workflow-`false && ...` und `RELAY_LIVE_ENABLED = false` am Programmeinstieg. Keine Gateway-/Provideraufrufe, keine Modellantworten, keine Secrets, keine Kosten und kein Merge.
- Noch nicht gelöst: echte Provider-/Modell-/Endpoint-Identitätsprüfung anhand tatsächlicher Antwortmetadaten, unabhängige Peer-Review-Runde, harter numerischer anbieterübergreifender Kostenstopp mit atomarer Reservierung/Reconciliation sowie weitergehende PII-/Datenschutz- und EU-Routenprüfung. Daher bleibt der Live-Council aus.


## Council Relay PR #63 – Modellidentitätsprüfung und Vercel-Konfigurationsaudit (28.11.2026)

- Draft-PR [#63](https://github.com/mouzzlii/Kreislauf/pull/63), Branch `integration/council-relay-mainline`; Änderungen bleiben ungemergt. Die beiden Live-Sperren (`false && ...` im Workflow und `RELAY_LIVE_ENABLED = false` am Programmeinstieg) wurden nicht verändert.
- Die vier Vercel Virtual Models wurden erneut direkt read-only aus dem Team `Kreislauf` gelesen. Aktive Ziele: GPT → `openai/gpt-5`, Claude → `anthropic/claude-sonnet-4.6`, Gemini → `google/gemini-3-flash`, Grok → `spacexai/grok-4.7`. Alle vier melden `zeroDataRetention=true` und `disallowPromptTraining=true`.
- Nur Claude hat eine explizite EU-Inferenzzone und Provider-Allowlist (`bedrock`, `vertexAnthropic`). Bei GPT, Gemini und Grok fehlen in der ausgelesenen Konfiguration explizite EU-Inferenzregionen und Provider-Allowlists. Daraus folgt keine belegte EU-Datenresidenz für diese drei Modelle. Es wurden keine Vercel-Einstellungen verändert.
- Die Vercel-Dokumentation bestätigt für Chat Completions ein `model`-Antwortfeld, das das tatsächlich verwendete Modell angibt. Der Relay vergleicht dieses Feld jetzt vor der Textannahme fail-closed mit dem aus der VMC-Konfiguration gelesenen kanonischen Zielmodell. Fehlende oder abweichende Modellidentität führt zum Abbruch. Synthetische Tests für alle vier Ziele, fehlende Identität, Alias statt kanonischem Ziel und nicht erlaubtes Ziel wurden ergänzt.
- Die Modellprüfung bestätigt **nicht** den konkreten Provider-Endpunkt oder die Inferenzregion. Die Struktur und Verfügbarkeit von `providerMetadata.gateway.modelAttempts` im rohen Chat-Completions-JSON ist für diesen Relay noch nicht ausreichend verifiziert; Provideridentität bleibt deshalb ein offenes Abnahme-Gate.
- Code-/Test-Head: `ad8d57524243644fc296639891cd268acc0b4cd6`; danach nur Statusdokumentation (`ac1b3a67719efaa4f47b3af078828e41a84e5f76`). Die fünf Tests aus `ai-team-providers.test.mjs` wurden lokal mit Node auf Basis der exakt ausgelesenen Dateien ausgeführt: **5/5 bestanden**. Das ist kein vollständiger Relay-/Projekt-CI-Lauf. GitHub meldet weiterhin den Vercel-Check `build-rate-limit` als fehlgeschlagen; für den neuen Code-Head wurde kein GitHub-Actions-Lauf gefunden. Die älteren grünen Läufe auf `4542cc9...` gelten nicht für diesen neuen Code.
- Keine Provider-/Gateway-Aufrufe, keine Modellantworten, keine Secrets gelesen oder geändert, keine Kosten, kein Deployment und kein Merge. Live-Ausführung bleibt bei 0 EUR gesperrt.

- Separater Sicherheitsstatus: Legacy-PR #62 (`ai/chatgpt-disable-main-relay`) ist weiterhin offen, Draft und ungemergt. Read-back von `main` bestätigt, dass dort weder die Runtime-Sperre noch das Workflow-`false &&`-Gate vorhanden ist. Daher darf Issue #11 weiterhin nicht als Live-Debattenauslöser verwendet werden. Keine Integration oder Produktionsauslösung ohne gesonderte Freigabe.
- Read-only Budgetaudit: aktives Vercel-Projektbudget 5 USD/Monat, aktueller Verbrauch 0 USD, BYOK wird in die Quote einbezogen; keine Team- oder Defaultbudgets. Das Budget bleibt ein Soft Cap und ist keine Freigabe für Ausgaben.


## Aktueller read-only Audit und Council-Erweiterung (01.12.2026)

- Vercel-Teamkonfiguration wurde read-only direkt geprüft. Fünf aktive Aliase vorhanden: `council-gpt` → `openai/gpt-5`; `council-claude` → `anthropic/claude-sonnet-4.6`; `council-gemini` → `google/gemini-3-flash`; `council-grok` → `spacexai/grok-4.7`; `council-llama` → `meta/llama-4-maverick`.
- Alle fünf Konfigurationen melden `zeroDataRetention=true` und `disallowPromptTraining=true`. Nur Claude hat eine explizite EU-Inferenzzone mit Bedrock und Vertex Anthropic. GPT, Gemini und Grok haben keine explizite EU-Inferenzregion in der gespeicherten Konfiguration. Llama ist auf Bedrock beschränkt, aber eine EU-Inferenzregion ist nicht bestätigt.
- Der Vercel-Projektbudget-Eintrag beträgt 5 USD monatlich, zählt BYOK mit und meldet aktuell 0 USD Verbrauch. Es ist ein Soft Cap, keine harte Ausgabenbegrenzung und keine Freigabe. Die aggregierte AI-Gateway-Nutzung der letzten sieben Tage lieferte keine Requests/Usage-Zeilen.
- Der Nutzerstandard bleibt 0 EUR Zusatzbudget. Workflow-Gate und unabhängige Runtime-Sperre im Council-Kandidaten bleiben beide deaktiviert. Es wurden keine Gateway-/Provider-Aufrufe ausgelöst, keine Modellantworten erzeugt und keine Kosten verursacht.
- Der Kandidat PR #63 verwendet jetzt alle fünf konfigurierten Aliase. Llama darf ausschließlich bei Klassifikation `public`, `synthetic` oder `anonymized` teilnehmen; private Projektquellen, personenbezogene Daten, Zugangsdaten und vertrauliche Inhalte bleiben ausgeschlossen. Die Datenklassifikation wird vor Kontextabruf und Tagesbudgetreservierung fail-closed geprüft.
- Council-Ablauf: fünf unabhängige Erstanalysen parallel; danach fünf getrennte Peer-Reviews im Ring (GPT prüft Claude, Claude prüft Gemini, Gemini prüft Grok, Grok prüft Llama, Llama prüft GPT); abschließend GPT-Synthese. Peer-Analysen werden vor Weitergabe redigiert und auf 4.000 Zeichen begrenzt; veröffentlichte Modellantworten werden redigiert und auf 3.000 Zeichen begrenzt.
- Ein erfolgreicher Lauf benötigt bis zu elf Modellaufrufe; bei zwei Debatten pro Tag wären bis zu 22 Aufrufe möglich. Da keine monetäre Hard-Cap mit atomarer Reservierung und Reconciliation vorhanden ist, bleibt der Live-Council zwingend deaktiviert.
- PR #63 bleibt Draft und ungemergt. Diese Implementierung und ihre Tests belegen keine echte Modell-Inferenz oder unabhängige Live-Prüfung.

- **CI-Nachweis:** KI-Team-Relay-CI Lauf #443 erfolgreich für Code-Commit `6ac2e562bcf1008a6c98cc8ae56f0d9e59c90ef9`; der allgemeine KREISLAUF-Build/Testlauf #1448 ebenfalls erfolgreich für denselben Code-Commit (TypeScript, automatisierte Tests, Code-Qualität und Produktionsbuild). Der anschließende Workflow-Namens-Commit `bb75ad04e748c40e4001d0e10f8bf0d155bf0003` hat keine Anwendungslogik geändert; Vercel Preview dafür steht auf READY.
