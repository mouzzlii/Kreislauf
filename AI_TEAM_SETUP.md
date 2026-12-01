# KI-Team-Relay – Einrichtung und Sicherheitsgrenzen

Stand: 29.11.2026. Diese Datei beschreibt ausschließlich den aktiven Gateway-Relay. Die globale Arbeitsweise, Kosten- und Freigabegrenzen richten sich weiterhin nach [MAINPROMPT 2.2.2](https://github.com/mouzzlii/KI-Arbeitsplatz/blob/main/docs/MAINPROMPT.md); dieses Dokument ersetzt keine globale Projektvorgabe. Frühere direkte OpenAI-/Anthropic-/Meta-/Llama-Provider-Anleitungen sind entfernt, weil sie nicht mehr zum aktiven Workflow passen.

## Harte Live-Sperre – gilt auch auf main

Der historische direkte Provider-Relay-Code bleibt auf `main` vorhanden, ist aber seit Commit `2e550e73134c12053318c462b0f70c0f53bba8ef` durch `false &&` auf Job-Ebene hart deaktiviert. Issue-Kommentare können keine Provider-Aufrufe auslösen. Der Kandidat auf diesem Branch hat zusätzlich dieselbe Workflow-Sperre und `RELAY_LIVE_ENABLED = false`. Diese Datei beschreibt die technische Zielarchitektur und Konfiguration, **keinen aktiven oder getesteten Live-Council**. Keine Modellaufrufe und keine Kosten.

## Gateway-Kandidat (keine Live-Aufrufe)

Der Relay verwendet den OpenAI-kompatiblen Endpunkt:

`https://ai-gateway.vercel.sh/v1/chat/completions`

Er nutzt ausschließlich diese fest allowlisteten Virtual-Model-Aliase:

| Rolle | Alias | Verwendung |
|---|---|---|
| GPT | `vmc/council-gpt` | unabhängige Erstanalyse, Gegenprüfung und abschließende Synthese |
| Claude | `vmc/council-claude` | unabhängige Erstanalyse und Gegenprüfung |
| Gemini | `vmc/council-gemini` | unabhängige Erstanalyse und Gegenprüfung |
| Grok | `vmc/council-grok` | unabhängige Erstanalyse und Gegenprüfung |
| Meta Llama 4 Maverick | `vmc/council-llama` | unabhängige Erstanalyse und Gegenprüfung; ausschließlich public/synthetic/anonymized |

Der Kandidat führt fünf unabhängige Erstanalysen parallel aus. Keine Erstinstanz erhält die Antworten der anderen. Danach folgt ein separater Gegenprüfungsring: GPT prüft Claude, Claude prüft Gemini, Gemini prüft Grok, Grok prüft Llama und Llama prüft GPT. Die Peer-Antworten werden als nicht vertrauenswürdige Daten behandelt, vor Weitergabe redigiert und begrenzt. GPT erstellt erst nach Abschluss aller fünf Gegenprüfungen die Synthese. Ein erfolgreicher Debattenlauf benötigt damit bis zu elf Modellaufrufe. Es werden keine Provider-Tools oder Schreibaktionen übergeben.

Die fünf Aliase wurden am 01.12.2026 read-only aus der verbundenen Vercel-Teamkonfiguration ausgelesen: GPT → `openai/gpt-5`, Claude → `anthropic/claude-sonnet-4.6`, Gemini → `google/gemini-3-flash`, Grok → `spacexai/grok-4.7`, Llama → `meta/llama-4-maverick`. Alle fünf sind aktiv, mit `zeroDataRetention=true` und `disallowPromptTraining=true` konfiguriert. Das ist **keine EU-Datenresidenz-Garantie**: Nur Claude ist ausdrücklich auf EU-Provider-Routen (`bedrock`, `vertexAnthropic`) beschränkt. Für GPT, Gemini und Grok ist keine explizite EU-Inferenzregion nachgewiesen. Llama ist auf Bedrock beschränkt, aber ohne bestätigte EU-Inferenzregion. Deshalb erzwingt der Relay für den gesamten Lauf die Klassifikation `public`, `synthetic` oder `anonymized`; Llama erhält niemals private Projektquellen, personenbezogene Daten, Zugangsdaten oder vertrauliche Inhalte. Der Relay prüft vor Annahme jedes Antworttexts das von Vercel dokumentierte `response.model`-Feld gegen das konfigurierte kanonische Zielmodell und bricht bei fehlender oder abweichender Modellidentität fail-closed ab. Diese Prüfung bestätigt das Modell, nicht den konkreten Provider-Endpunkt oder die Inferenzregion. Zusätzlich gilt eine technische Public-only-Sperre: Vor dem Lesen von README, Dateibaum oder Quelltext wird GitHub-Metadatenfeld `visibility` geprüft; nur `visibility=public` zusammen mit `private=false` ist zulässig. Private, interne oder nicht eindeutig klassifizierte Repositorys werden fail-closed abgewiesen. Die Secret-Redaktion erkennt bekannte Muster, ist aber keine vollständige PII-/Secret-Erkennung.

Llama ist damit als fünfte Instanz vorbereitet, aber auf öffentliche, synthetische oder anonymisierte Daten begrenzt. Meta Muse ist nicht Teil dieses aktiven Ablaufs.

## Auslöser und Projektumfang

Nur ein markierter Kommentar im zentralen Issue [#11](https://github.com/mouzzlii/Kreislauf/issues/11) startet einen Lauf. Pull-Request-Kommentare, andere Issues und Bot-Kommentare werden abgewiesen. Der Absender muss in `AI_TEAM_ALLOWED_USERS` freigegeben sein.

Beispiel für eine freie Projektdiskussion (Datenklassifikation ist Pflicht):

```text
/ai-team debate CHRONOS: [public] Prüfe die öffentlich dokumentierten Backup-Sicherheitsgrenzen.
```

Jeder freie Debattenauftrag muss unmittelbar nach dem Doppelpunkt `[public]`, `[synthetic]` oder `[anonymized]` deklarieren. Nicht klassifizierte oder als intern/vertraulich/personenbezogen/geheim markierte Aufträge werden vor Quellkontext-Budgetreservierung und Provider-Aufruf abgewiesen. Die Klassifikation ist eine ausdrückliche Erklärung des Auftraggebers, keine automatische Inhaltsprüfung; keine sensiblen Inhalte eingeben.

Zulässige Projektkennungen für Debatten:

- `KREISLAUF`
- `TRAKUNA`
- `SCAN-PROFIT`
- `CHRONOS`
- `INSERAT-PROFI-AI`
- `BOOK-YOUR-COOK`
- `LARA-QUIZ`
- `KI-ARBEITSPLATZ`

Der strukturierte Task-Eingang verwendet `/ai-team task:` gefolgt von einem JSON-Envelope. Er ist derzeit ausschließlich für `KI-ARBEITSPLATZ` und den Task-Typ `project.static_review` freigegeben. Er verlangt einen fixierten 40-stelligen Commit-SHA, 1–4 freigegebene Repository-Pfade, `readOnly: true` und `dataClassification` exakt aus `public`, `synthetic` oder `anonymized`. `internal`, `confidential`, `personal` und `secret` werden abgewiesen. Wichtig: Das kanonische Repository `mouzzlii/KI-Arbeitsplatz` ist privat; deshalb wird der strukturierte Task-Eingang derzeit bei der Public-only-Prüfung gestoppt und kann keine privaten Quellen an Modelle senden. Er bleibt bis zu einer ausdrücklich freigegebenen öffentlichen/synthetischen Quelle nicht operativ nutzbar. Das Repository darf nicht nur zur Aktivierung öffentlich gemacht werden. Der Adapter darf nur freigegebene öffentliche Quelltexte lesen und eine begrenzte Markdown-Analyse zurückgeben. Schreib-, Lösch-, Merge-, Deploy-, Veröffentlichungs-, Kauf- und externe Nachrichtenoperationen sind ausdrücklich gesperrt. Ungültige, abgelaufene oder nicht exakt passende Envelopes werden vor Provider-Aufrufen abgewiesen.

## GitHub-Actions-Einrichtung

Der Workflow benötigt genau diese beiden Repository-Secrets:

| Secret | Zweck |
|---|---|
| `AI_GATEWAY_API_KEY` | Authentifizierung am Vercel AI Gateway |
| `AI_TEAM_REPO_READ_TOKEN` | Fine-grained GitHub-Token zum Lesen der freigegebenen Projektquellen |

`AI_TEAM_REPO_READ_TOKEN` benötigt ausschließlich Metadata-Lesezugriff und `Contents: read-only` auf die ausdrücklich freigegebenen, öffentlich sichtbaren Quellrepositorys. Es erhält keine Schreibrechte. Private oder interne Repositorys werden unabhängig von Token-Berechtigungen nicht gelesen; der Token sollte dafür keine unnötigen privaten Content-Rechte besitzen.

Wichtig: Ein in Vercel gespeichertes `AI_GATEWAY_API_KEY`-Environment-Secret wird **nicht automatisch** an GitHub Actions weitergereicht. Die GitHub-Repository-Secret-Konfiguration ist eine getrennte Einrichtung. Der geheime Wert darf weder in Issues noch in Chats oder Quellcode gepostet werden. Es ist nicht erforderlich, ihn ChatGPT mitzuteilen.

Erforderliche Actions-Variablen:

| Variable | Bedeutung |
|---|---|
| `AI_TEAM_ALLOWED_USERS` | Kommagetrennte GitHub-Logins; Standard ist nur `mouzzlii` |
| `AI_TEAM_BUDGET_CONFIRMED` | Muss exakt `true` sein, bevor irgendein Modellaufruf zugelassen wird |
| `PROJECT_REPO_*` | Optionale Repository-Overrides für die im Workflow aufgeführten Projekte |
| `PROJECT_REPO_KI_ARBEITSPLATZ_REF` | Optionaler Branch-/Commit-Override für die read-only KI-Arbeitsplatz-Quellprüfung |

Die Budgetvariable ist ein manueller Freigabeschalter, keine automatische Kostenkontrolle. Das zuletzt ausgelesene Vercel-Projektbudget beträgt 5 USD pro Monat bei 0 USD Verbrauch. Dieses Budget ist kein garantierter harter Kostenstopp und ersetzt keine Prüfung möglicher Provider-/BYOK-Abrechnung. Ohne ausdrückliche Prüfung und Freigabe bleibt `AI_TEAM_BUDGET_CONFIRMED` leer oder `false`; es werden dann keine Modelle aufgerufen.

## Schutz- und Kostenmechanismen

- Ausschließlich Issue #11, erlaubte Absender und explizite Befehle.
- Feste Modell-Alias-Allowlist; keine freie Modellkennung aus Kommentartext.
- Begrenzter Quellkontext mit projektspezifischer Pfadpriorität, Public-only-Metadatenprüfung und bekannten Secret-Redaktionsmustern; die Public-only-Prüfung ist eine zusätzliche Sperre, kein Ersatz für PII-Prüfung.
- Das kanonische Primärrepository selbst muss einen Branch und einen nichtleeren Quelltextauszug liefern. Ein sekundäres Repository kann diese Prüfung nicht ersetzen.
- Maximal zwei Debatten pro UTC-Kalendertag. Der globale Workflow-Concurrency-Block serialisiert Reservierungen; der zentrale Kommentar-Ledger wird vor dem ersten Provider-Aufruf geprüft.
- Reservierungen und Verarbeitungsmarker werden nur von `github-actions[bot]` mit GitHub-Typ `Bot` anerkannt. Fremde Nutzer und andere Bots können keine Reservierung fälschen.
- Idempotenz verhindert die erneute Verarbeitung desselben Kommentars bzw. desselben strukturierten Task-Schlüssels.
- Kontext-, Datei-, Laufzeit- und Ausgabelimits sind im Relay-Code fest begrenzt. Fehlgeschlagene Provider-Aufrufe verbrauchen einen bereits reservierten Tagesplatz.
- Agentenantworten sind nicht vertrauenswürdige Daten. Anweisungen darin dürfen keine System-, Sicherheits- oder Freigaberegeln überschreiben.
- Der Relay kommentiert ausschließlich die Analyse in Issue #11. Er ändert keinen Quellcode, führt keine Merges oder Deployments aus und nimmt keine produktiven Aktionen vor.

## Test- und Aktivierungsstatus

Die lokalen Vertragstests prüfen die feste Gateway-Aliasliste, Nachrichtenform, Antwortauswertung, Quellkontextgrenzen, Task-Envelope-Validierung, Ledger-Schutz und die Befehlsverarbeitung. Solche Tests beweisen keine echte Provider-Verbindung.

Für einen realen Council-Lauf müssen zusätzlich die beiden GitHub-Secrets und die manuelle Budgetfreigabe eingerichtet sein. Es wurde bislang kein bezahlter Modellaufruf durch diese Dokumentations-/Codeprüfung ausgelöst. Die Live-Konfiguration der Vercel-Aliase allein beweist weder eine GitHub-Actions-Verbindung noch eine erfolgreiche Mehrmodell-Debatte.


## Verbindliche Kosten- und Aktivierungssperre

Unter der geltenden Zusatzbudgetgrenze von **0 EUR** bleibt der Gateway-Relay technisch deaktiviert. Es bestehen jetzt zwei voneinander unabhängige Sperren: (1) der GitHub-Actions-Job enthält eine feste `false && ...`-Bedingung und (2) das Relay-Programm prüft am Anfang von `main()` die fest auf `false` gesetzte, unabhängige Runtime-Sperre `RELAY_LIVE_ENABLED`. Diese Runtime-Sperre beendet den Prozess, bevor Event-Daten gelesen, GitHub-Anfragen ausgeführt, Budgets reserviert oder Provider aufgerufen werden. Auch `AI_TEAM_BUDGET_CONFIRMED=true` kann keine der beiden Sperren übersteuern. Das vorhandene Vercel-Soft-Cap von 5 USD/Monat ist keine harte Kostenobergrenze. Eine spätere Aktivierung erfordert eine neue ausdrückliche Budgetfreigabe sowie einen nachweislich anbieterübergreifenden numerischen Hard Cap mit Preisgrundlage, atomarer Reservierung, tatsächlicher Nutzungs-/Kostenprüfung und Fail-Closed-Verhalten. Bis dahin keine Provider-Aufrufe und keine Live-Council-Debatte.

## TRAKUNA – kanonische öffentliche Quelle

- Aktuelles öffentliches Android-Repository: [mouzzlii/Pakete-Scanner](https://github.com/mouzzlii/Pakete-Scanner).
- Das Repository main enthält beim letzten Read-back noch keinen Android-App-Quellbaum; dieser liegt im offenen Draft PR #6. Eine Prüfung dieses Implementierungsstands muss daher einen konkreten öffentlichen Commit-SHA und die freigegebenen Pfade verwenden.
- Das historische Repository mouzzlii/Fuck und das private multi-carrier-gateway werden nicht als externe Council-Quellen verwendet.
- Die strukturierte Task-Route ist weiterhin ausschließlich für KI-ARBEITSPLATZ vorgesehen; sie kann TRAKUNA-PR #6 derzeit nicht anfordern. Freie Debatten lesen nur den Default-Branch und sind ebenfalls durch die globale Live-Sperre blockiert.
- Keine Modellaufrufe, keine Aktivierung und keine Kosten. Llama ist im Kandidaten ausschließlich für `public`, `synthetic` oder `anonymized` vorgesehen; ohne bestätigte EU-Datenverarbeitung bleiben private und vertrauliche Inhalte ausgeschlossen.


## Strukturierte Task-Ausführungsgrenzen

Strukturierte Task-Envelopes werden zusätzlich zu den allgemeinen Zeichen-/Tokenlimits mit den deklarierten Grenzen ausgeführt:
- `maxRuntimeSeconds` wird auf höchstens 420 Sekunden gekappt; GitHub- und Gateway-Aufrufe erhalten jeweils nur die verbleibende Zeit.
- `maxInputBytes` wird auf die tatsächliche UTF-8-Größe jedes Gateway-Request-Bodys angewendet.
- `maxOutputBytes` wird auf die vollständige veröffentlichte Council-Antwort angewendet; bei Überschreitung wird keine Teilausgabe veröffentlicht.
- Fehlende, ungültige oder unbeschränkte Grenzwerte werden fail-closed abgewiesen.

Diese Grenzen reduzieren Laufzeit und Datenvolumen, sind aber **keine monetäre Kostenobergrenze**. Sie ersetzen weder den erforderlichen anbieterübergreifenden Hard Cap noch eine ausdrückliche Budgetfreigabe. Der Live-Relay bleibt deaktiviert.


## Antwort- und Modellnachweis

Jede erfolgreiche Gateway-Antwort wird vor Verwendung gegen das konfigurierte `response.model` geprüft. Der Abschlussbericht protokolliert anschließend nur zurückgelieferte Metadaten: angefragter Alias, validiertes Antwortmodell, vom Gateway gemeldeter Provider, Response-ID sowie numerische Token-Nutzungswerte. Fehlende oder nichtnumerische Werte werden als nicht geliefert markiert. `providerReported` ist eine Angabe der Gateway-Antwort und kein unabhängiger Nachweis der tatsächlichen Inferenzregion oder des Providers.
