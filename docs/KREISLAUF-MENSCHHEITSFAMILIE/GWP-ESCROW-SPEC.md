# Gemeinwohl-Punkte, Umlaufsicherung und Treuhand

**Stand:** 30.11.2026  
**Quelle:** Nutzer-Master-Briefing „Projekt Menschheitsfamilie & Plattform KREISLAUF“ vom 30.11.2026  
**Status:** Produktziel / fachliche Spezifikation in Ausarbeitung. Keine dieser Regeln ist dadurch bereits vollständig implementiert oder rechtlich freigegeben.

## 1. Zweck und Begriffe

KREISLAUF ist das digitale und organisatorische Betriebssystem der Menschheitsfamilie. Die Plattform soll regionale Fähigkeiten, Waren, Hilfe und ungenutzte Ressourcen sichtbar und austauschbar machen. Die erste operative Pilotregion bleibt Yspertal / B36; spätere Regionen sind Erweiterungen derselben Plattform.

Die interne Verrechnungseinheit heißt **Gemeinwohl-Punkte (GWP)**. GWP sind nach der Produktvorgabe:
- eine interne Verrechnungseinheit für bestätigte Beiträge, Waren und Leistungen;
- nicht gegen Euro auszahlbar oder rücktauschbar;
- keine Anlage, kein Sparprodukt und kein Instrument zur Kapitalvermehrung;
- nicht übertragbar außerhalb des KREISLAUF-Ökosystems;
- kein Ersatz für gesetzliche Buchführungs-, Steuer- oder Nachweispflichten.

Diese Produktbeschreibung ist keine rechtliche Klassifikation. Entscheidend ist die tatsächliche wirtschaftliche und vertragliche Ausgestaltung.

## 2. GWP-Konten, Entstehung und Umlauf

- Jede Buchung benötigt einen nachvollziehbaren Grund, eine Referenz auf den Vorgang, Zeitstempel, Region und ausführenden Berechtigten.
- GWP entstehen nur aufgrund definierter und bestätigter Beiträge, Aufgaben, Leistungen oder anderer ausdrücklich freigegebener Ausgabegründe.
- Neue verifizierte Mitglieder können ein begrenztes Startkontingent oder ein Überziehungslimit erhalten, damit Ringtausch auch ohne vorheriges Guthaben möglich wird.
- Startgutschrift und Kreditlimit sind getrennte Konzepte: Eine Gutschrift erhöht den ausgegebenen GWP-Bestand; ein Kreditlimit erlaubt einen begrenzten negativen Kontostand. Die endgültige Variante, Höhe, Laufzeit, regionale Gültigkeit und Missbrauchsgrenzen sind noch festzulegen.
- Regionen können eigene Fonds und Regeln haben. Eine regionsübergreifende Verrechnung oder Umrechnung ist nicht automatisch erlaubt und benötigt eine eigene Entscheidung.

### Unveränderliches Buchungsjournal

Das Ledger ist die maßgebliche Historie. Buchungen werden nicht überschrieben oder gelöscht. Korrekturen erfolgen durch nachvollziehbare Gegen- bzw. Stornobuchungen. Kontostände müssen aus dem Ledger reproduzierbar sein oder durch kontrollierte, geprüfte Snapshots beschleunigt werden.

Technische Mindestanforderungen:
- Ganzzahlige kleinste GWP-Einheiten oder eine andere exakt definierte Festkomma-Darstellung; keine binären Fließkommazahlen.
- Serverseitige Transaktionen mit konsistenter Kontensperre und deterministischer Reihenfolge.
- Idempotenzschlüssel und Datenbank-Constraints gegen doppelte Buchungen.
- Getrennte Konten bzw. Buchungskategorien für Mitglieder, Treuhand, Gemeinschaftsfonds und Umlaufsicherungs-Sammelkonto.
- Jede Ausgabe, Vergabe, Reservierung, Freigabe, Rückbuchung und Korrektur erhält Auditdaten und einen maschinenprüfbaren Buchungstyp.

## 3. 30-Tage-Umlaufsicherung (Demurrage)

**Produktentscheidung:** Nicht verwendetes GWP-Guthaben soll nach einem 30-Tage-Zyklus anteilig an Wert verlieren bzw. teilweise verfallen, damit GWP im Umlauf bleiben und nicht als Wertanlage gehortet werden.

Noch **nicht entschieden** sind:
- der konkrete Prozentsatz je 30-Tage-Zyklus;
- ob der Abzug nur vom frei verfügbaren Guthaben oder auch von bestimmten anderen Guthabenkategorien erfolgt;
- ob die Berechnung linear oder mit Zinseszinseffekt erfolgt;
- Rundungsregel, Mindestbetrag und Behandlung sehr kleiner Restbeträge;
- Verwendung bzw. endgültige Verbuchung der abgezogenen GWP (z. B. Gemeinschaftsfonds oder dauerhaftes Umlaufsicherungskonto).

Die bisherige Codebasis enthält einen historischen Wert von 0,5 % pro vollem ruhendem Monat (demurrage_bps = 50). Dieser Wert ist **kein bestätigter endgültiger GWP-Satz** und darf nicht ungeprüft als Nutzerentscheidung übernommen werden.

Technische Anforderungen für die spätere Implementierung:
1. Der Startzeitpunkt und die Periodenabgrenzung müssen eindeutig sein (30 × 24 Stunden oder kalendarische Periode – eine Variante festlegen).
2. Pro Mitglied, Wallet und Periode darf höchstens eine Demurrage-Buchung entstehen.
3. Wiederholte Jobs müssen idempotent sein; ein fehlgeschlagener Lauf muss sicher fortsetzbar bleiben.
4. Rundungsreste müssen deterministisch behandelt werden, damit kleine Guthaben nicht dauerhaft von der Berechnung ausgenommen oder mehrfach belastet werden.
5. Die Demurrage selbst darf nicht ungewollt den Aktivitätszeitpunkt zurücksetzen und dadurch weitere Perioden verfälschen.
6. Reservierte GWP in einem offenen Treuhandvorgang dürfen nicht während der Sperre unerwartet abgezogen werden. Die endgültige Behandlung reservierter Beträge muss vor Implementierung festgelegt sein.
7. Jede Berechnung muss mit Regelversion, Bemessungsgrundlage, Satz, Periode, Rundung und Ergebnis auditierbar sein.
8. Tests müssen Grenzzeitpunkte, parallele Jobs, Null-/Kleinstbeträge, sehr große Guthaben, Rückbuchungen und Regeländerungen abdecken.

## 4. Gemeinschaftliches Treuhandverfahren

Das Treuhandverfahren ist ein interner, vorgangsgebundener **GWP-Halte- und Freigabeprozess**. Es ist nicht als Verwahrung oder Transfer von Euro-Geld zu beschreiben.

Sollablauf:
1. Ein Tauschangebot wird angenommen und die Parteien bestätigen die vereinbarten Leistungen/Waren sowie den GWP-Anteil.
2. Die erforderlichen GWP werden serverseitig atomar aus dem frei verfügbaren Guthaben in ein gesperrtes Treuhandkonto umgebucht. Sie sind währenddessen für andere Vorgänge nicht verfügbar.
3. Die Übergabe bzw. Leistungserbringung wird von den beteiligten Parteien bestätigt.
4. Bei vollständiger Bestätigung werden die gesperrten GWP idempotent an den Anbieter freigegeben.
5. Bei Abbruch, Widerruf oder berechtigter Rückabwicklung werden die GWP nach den festgelegten Regeln an das ursprüngliche Mitglied zurückgebucht.
6. Bei Streit bleibt der Betrag gesperrt, bis eine zulässige Entscheidung oder ein definierter Frist-/Eskalationsprozess greift.

Sicherheitsanforderungen:
- Kein UI-Schalter und keine clientseitige Kontostandsänderung kann GWP reservieren oder freigeben.
- Reservierung, Freigabe und Rückbuchung sind atomar, idempotent und gegen parallele Requests geschützt.
- Es gibt eindeutige Vorgangsstatus und erlaubte Statusübergänge; keine doppelte Freigabe.
- Anbieter, Käufer und Moderatoren dürfen nicht ihre eigenen Streitfälle entscheiden.
- Jede Entscheidung benötigt Begründung, Zeitstempel, Rollenprüfung und Auditspur.
- Fristen, Einspruch, Befangenheit, Enthaltung, Nichterreichbarkeit und Patt müssen geregelt werden.

### Gemeinschaftsrat

Streitfälle werden durch einen gewählten und rotierenden Gemeinschaftsrat mit regionaler Zuständigkeit geprüft. Die bereits dokumentierte Zielmechanik von sieben zugeteilten Moderationspersonen, mindestens vier Stimmen und Zweidrittelmehrheit bleibt ein Ausgangspunkt; Wahl, Rotation, Befangenheit, Quorum, Einspruch und Amtsdauer müssen in einer eigenen Governance-Regel abschließend definiert werden.

## 5. Produktpass und Übergabeorte

### QR-Produkthistorie

Größere Gegenstände und Werkzeuge können einen eindeutigen QR-Code erhalten. Ein Scan soll – abhängig von Berechtigung und Sichtbarkeit – die freigegebene Produktgeschichte zeigen:
- Herkunft bzw. dokumentierte Vorbesitz- und Übergabeereignisse;
- Zustand und Zustandsänderungen;
- Reparaturen, Wartung und verwendete Ersatzteile;
- Bedienungsanleitungen, Sicherheits- und Pflegehinweise;
- Datum und Art bestätigter Ereignisse.

Datenschutz- und Sicherheitsgrenzen:
- Der QR-Code ist ein Finder/Verweis, kein alleiniger Eigentums-, Identitäts- oder Freigabenachweis.
- Personenbezogene Daten früherer Eigentümer werden nicht standardmäßig öffentlich angezeigt.
- Einträge benötigen Herkunftskennzeichnung (vom Eigentümer gemeldet, von Fachbetrieb bestätigt, durch Plattformprozess bestätigt).
- Korrekturen erfolgen nachvollziehbar; sensible Dokumente bleiben zugriffsbeschränkt.
- Übergabe eines Gegenstands überträgt nicht automatisch persönliche Kontodaten oder private Nachrichten.

### what3words

what3words kann als optionale Präzisionshilfe für Übergaben an Orten ohne brauchbare Adresse dienen. Es ist ein externer Dienst und darf nicht zur einzigen Ortsreferenz werden. Erforderlich sind:
- eine alternative Karten-/Koordinaten- oder Textbeschreibung;
- ausdrückliche Freigabe des genauen Übergabepunkts nur an berechtigte Beteiligte;
- sparsame Speicherung und Lösch-/Aufbewahrungsregeln für präzise Standortdaten;
- keine öffentliche Veröffentlichung privater Wohn- oder Aufenthaltsorte ohne Einwilligung;
- Prüfung von Kosten, Nutzungsbedingungen, Verfügbarkeit und Datenschutz vor Integration.

## 6. Physische Synergien

KREISLAUF kann mit physischen Kreislaufmodulen verbunden werden, insbesondere:
- ReFlex und ReFlex VacMail: langlebige Mehrweg-Versandtaschen und Schutzmatten;
- lokale Mobilität, Reparatur und Werkzeugverleih;
- regionale Sammel-, Abhol- und Übergabestationen.

Diese Module sind Produkt-/Forschungsziele. Ihre Existenz, Serienreife, Materialeigenschaften, Lieferfähigkeit oder Wirtschaftlichkeit ist nicht durch diese Spezifikation belegt.

## 7. Technische Zielarchitektur und tatsächlicher Stand

**Zielarchitektur aus dem Nutzer-Master-Briefing:** Next.js App Router, React, TypeScript, Tailwind CSS sowie Supabase mit PostgreSQL, Row Level Security, Auth, Realtime und Edge Functions.

**Tatsächlicher Repository-Stand beim Abgleich am 30.11.2026:** Das bestehende Repository verwendet TypeScript, React, Vite/TanStack Start, Tailwind sowie PGlite bzw. Neon/PostgreSQL über DATABASE_URL. Die vorhandenen Supabase-Projekte sind nicht automatisch mit dem aktuellen App-Code verbunden. Es wurde keine Migration auf Next.js oder Supabase ausgeführt.

Daher gilt:
- Die Zielarchitektur ist als Nutzer-Vorgabe dokumentiert, aber nicht als bereits implementiert.
- Vor einer Migration ist eine technische Vergleichsentscheidung nötig: Funktionsparität, Auth, Datenmodell, SQL-Migrationen, RLS, Storage, Realtime, Edge Functions, Kosten, Datenschutz, Export/Restore und Rückfallpfad.
- Kein bestehender Datenbestand und keine funktionierende Demo darf durch eine ungeprüfte Neuimplementierung verloren gehen.
- Alle Entwicklungsanleitungen und Freigabeschritte für dieses Projekt müssen ohne Desktop-IDE und ohne lokalen PC ausführbar sein: Android-Smartphone, browserbasierte GitHub-/Hosting-/Datenbankoberflächen und vollständig einfügbare Dateien/SQL-Skripte.
- Änderungen erfolgen isoliert über Feature-Branches und Pull Requests. Kein ungeprüfter Eingriff in main.

## 8. Rechtliche und steuerliche Freigabegates – Österreich

Die Aussagen „nicht gegen Euro eintauschbar“, „kein Geld“ und „keine Anlage“ sind wichtige Produktgrenzen, ersetzen aber keine rechtliche Einordnung. Die FMA beschreibt Regionalwährungen in ihrem Rundschreiben „Begrenzte Netze“ (Stand 18.11.2019) als je nach konkreter Ausgestaltung möglicherweise Gutschein-/Zahlungsinstrumente und weist auf mögliche Berührungspunkte mit ZaDiG 2018 und BWG hin. Die FMA empfiehlt vor Ausgabe eines Zahlungsinstruments eine Anfrage, ob die Voraussetzungen einer Ausnahme tatsächlich vorliegen. Das Rundschreiben ist ausdrücklich eine Orientierungshilfe und keine Verordnung.

Vor realer Ausgabe oder Nutzung von GWP sind daher mindestens zu prüfen:
- Zahlungsdienste-/Gutschein-/E-Geld-/BWG-Einordnung anhand des tatsächlichen Ausgabe-, Annahme-, Übertragungs- und Rücktauschmodells;
- ob ein begrenztes Netzwerk oder eine andere Ausnahme überhaupt einschlägig ist und welche Grenzen ein späterer Ausbau auf weitere Regionen setzt;
- steuerliche Behandlung von Waren- und Leistungstausch, GWP-Buchungen, Demurrage, Startguthaben, Fondsbeiträgen und B2B-Vorgängen;
- Umsatzsteuer, Einkommen-/Körperschaftsteuer, Aufzeichnungs-, Beleg- und Rechnungslegungspflichten;
- Verbraucher-, Vereins-, Gewerbe-, Haftungs- und Datenschutzrecht;
- schriftliche fachliche Stellungnahme und bei Bedarf Vorabklärung mit der FMA.

Das BMF führt in seinen Umsatzsteuerrichtlinien aus, dass beim Tausch und tauschähnlichen Umsatz der Wert jeder Leistung grundsätzlich als Entgelt für die andere Leistung gilt. Die konkrete Anwendbarkeit auf einzelne Mitglieder und Vorgänge ist gesondert zu beurteilen. Es wird keine Steuerfreiheit oder aufsichtsrechtliche Ausnahme zugesichert.

Quellen (offizielle Stellen; Abruf 30.11.2026):
- FMA, Rundschreiben Begrenzte Netze, insbesondere Abschnitte 1, 5 und 6.2: https://www.fma.gv.at/wp-content/plugins/dw-fma/download.php?d=4218
- BMF, Umsatzsteuerrichtlinien 2000, Rz 671 (Tausch und tauschähnlicher Umsatz): https://findok.bmf.gv.at/findok/volltext?segmentId=9761a44b-696c-4136-b233-c1a92f95f199
- BMF, Einkommensteuerrichtlinien 2000, Rz 1066 (Tausch): https://findok.bmf.gv.at/findok/volltext?segmentId=f16a4258-d22b-4509-bd51-6dfd116c8553

## 9. Read-only Code-Audit des bestehenden Hauptzweigs

**Geprüfter Hauptzweig:** `main`, Basis-Commit `8d90ae2b540c03a316d6b9ae39051c22605f736a` (30.11.2026). Die folgenden Befunde stammen aus dem bestehenden Code, nicht aus dieser neuen Spezifikation.

| Bereich | Tatsächlich im geprüften Code | Konsequenz |
|---|---|---|
| Kontostand | `profiles.karma_balance` ist ein veränderbarer Integer mit CHECK >= 0. | Kein Überziehungslimit; für gegenseitigen Kredit ist ein eigenes Konten-/Limitmodell nötig. |
| Ledger | `ledger_entries` kennt mint/transfer/demurrage; UPDATE und DELETE werden durch Trigger verhindert. | Gute Unveränderlichkeitsbasis, aber kein vollständiges doppelseitiges Kontenjournal: Buchungen enthalten Sender/Empfänger und Betrag, nicht ausgeglichene Soll-/Haben-Konten. |
| Demurrage | `regions.demurrage_bps` steht historisch auf 50 (= 0,5 %); `apply_demurrage()` nutzt volle 30-Tage-Perioden über 2.592.000 Sekunden. | Der aktuelle Code ist ein historischer 0,5-%-Ansatz, nicht die endgültig beschlossene GWP-Regel. Er berechnet bei mehreren verstrichenen Perioden die Abgabe linear auf dem aktuellen Kontostand und setzt danach `last_activity_at` zurück. Periodenbeleg, Regelversion und Rundungsrest werden nicht separat gespeichert. |
| Tauschreservierung | `trade_requests` speichert `karma_amount`; beim Erstellen wird das Inserat reserviert, aber kein GWP-Betrag auf ein Treuhandkonto gebucht. | Der vorhandene Ablauf ist keine echte GWP-Sperre. |
| Abschluss | `CONFIRM_TRADE_REQUEST_SQL` prüft das aktuelle Guthaben und belastet es erst, wenn beide Parteien bestätigt haben. | Zwischen Annahme und Abschluss bleibt der Betrag im bisherigen Modell grundsätzlich anderweitig verfügbar; eine konkurrierende Ausgabe kann den späteren Abschluss verhindern. |
| Streitfall | Die Moderationsfunktion kann bei positivem Entscheid direkt das Guthaben belasten und den Ledger-Eintrag schreiben. | Auch hier ist keine vorgelagerte Treuhandreservierung nachgewiesen. |
| Gemeinschaftsrat | Das Schema weist sieben Moderatoren zu und verlangt mindestens vier Stimmen sowie zwei Drittel Mehrheit. | Die im Master-Briefing verlangte Wahl und Rotation der Ratsmitglieder ist durch diese Tabellen/Funktionen nicht belegt. |
| Datenbankschutz | Die Migration 0002 beschreibt ausdrücklich, dass RLS nicht aktiviert ist und die Autorisierung serverseitig über eine vertrauenswürdige App-Rolle erfolgt. Migration 0006 aktiviert RLS gezielt für Streitfall-Zuordnungen und -Stimmen. | Bei einer Supabase-Migration müssen RLS-Policies für sämtliche personenbezogenen und buchungsrelevanten Tabellen systematisch entworfen und getestet werden; ein bloßer Verbindungswechsel reicht nicht. |

Geprüfte Quellpfade:
- [migrations/0002_kreislauf.sql](https://github.com/mouzzlii/Kreislauf/blob/main/migrations/0002_kreislauf.sql)
- [migrations/0004_direct_combined_trade.sql](https://github.com/mouzzlii/Kreislauf/blob/main/migrations/0004_direct_combined_trade.sql)
- [migrations/0006_trade_dispute_moderation_quorum.sql](https://github.com/mouzzlii/Kreislauf/blob/main/migrations/0006_trade_dispute_moderation_quorum.sql)
- [src/features/kreislauf/trade-queries.ts](https://github.com/mouzzlii/Kreislauf/blob/main/src/features/kreislauf/trade-queries.ts)

**Audit-Grenze:** Dies ist ein gezielter Quellcode-/Schema-Readback, kein vollständiger Penetrationstest, keine echte Mehrbenutzerprüfung und keine Datenbankmigration. Die Befunde rechtfertigen, GWP-Ledger und Treuhand vor einer Live-Punkteökonomie neu zu spezifizieren, aber nicht, bestehende Daten oder Funktionen ungeprüft zu ersetzen.

## 10. Status und nächste Reihenfolge

| Baustein | Status am 30.11.2026 |
|---|---|
| Gemeinwohl-Punkte als Name und nicht auszahlbare interne Verrechnungseinheit | Als Produktvorgabe beschrieben |
| 30-Tage-Demurrage | Als Produktvorgabe beschrieben; Prozentsatz und Detailregeln offen |
| Start-/Überziehungslimit für verifizierte Mitglieder | Ziel beschrieben; Höhe und Ausgestaltung offen |
| Unveränderliches Ledger | Teilweise im bestehenden Schema vorhanden; fachliche Vollständigkeit nicht abgenommen |
| GWP-Reservierung / Escrow-Hold | Ziel beschrieben; bestehende Main-Implementierung reserviert die Punkte nicht nachweislich |
| Rotierender Gemeinschaftsrat | Ziel beschrieben; Governance-Regeln noch zu spezifizieren |
| QR-Produkthistorie | Ziel beschrieben; Sichtbarkeit und Datenmodell offen |
| what3words | Optionale Zielintegration; nicht implementiert |
| ReFlex / ReFlex VacMail | Physisches Entwicklungsziel; nicht durch diese Plattform-Spezifikation umgesetzt |
| Next.js / Supabase | Zielarchitektur aus dem Briefing; im aktuellen Repository nicht umgesetzt |
| Österreichische Rechts-/Steuerfreigabe | Offen; vor Realbetrieb erforderlich |

Empfohlene Reihenfolge:
1. GWP-Regelwerk und österreichische Rechts-/Steuerprüfung vor Live-Ausgabe.
2. Fachliches Ledger-/Kontenmodell einschließlich Fonds, Startguthaben und Kreditlimits.
3. Exakte Demurrage-Regeln mit deterministischen Rundungs- und Periodentests.
4. Escrow-Statusmaschine und atomare GWP-Reservierung/Freigabe/Rückbuchung.
5. Mehrbenutzer-, Rollen-, Missbrauchs- und Wiederherstellungstests.
6. Erst danach QR-Produktpass, what3words und physische Integrationsmodule.

**Wichtig:** Dieses Dokument ergänzt die gemeinsame Produktbaseline. Es ändert keine Datenbank, keine produktiven Systeme, keine Zugangsdaten, keine Hosting-Einstellungen und keinen Hauptzweig.


## Aktueller Code-Read-back – 08.12.2026

**Geprüfter Hauptzweig:** `main`, Commit `5380268cb748c400646b9b926d80b015cc8e1cfe`. Dieser Nachtrag ergänzt den historischen Audit in Abschnitt 9; er ersetzt keine frühere Entscheidungs- oder Testhistorie.

| Bereich | Aktueller Nachweis auf `main` | Konsequenz |
|---|---|---|
| Demurrage | `migrations/0002_kreislauf.sql` (Blob `ca1df7fdce6283115a12462740448d7bfe76bcc3`) setzt `demurrage_bps = 50`; `apply_demurrage()` arbeitet mit vollen 30-Tage-Perioden und schreibt den historischen 0,5-%-Text in das Ledger. | Weiterhin nur historischer 0,5-%-Ansatz, nicht die endgültige GWP-Regel. |
| Ledger-Typen | `migrations/0003_kreislauf_v2.sql` (Blob `05a38dcf22b96fc83a7ec5b905a88bec69a23307`) erweitert `entry_kind` um `activity`. | Die aktuelle Schemahistorie muss einschließlich Migration 0003 gelesen werden; die ältere Migration 0002 allein ist unvollständig. |
| Ledger-Schutz | Migration 0002 richtet einen Trigger ein, der UPDATE und DELETE auf `ledger_entries` verhindert. Buchungen enthalten Sender, Empfänger und Betrag in einer Ledger-Zeile. | Append-only-Schutz vorhanden; ein ausgeglichenes Soll-/Haben-Kontenjournal mit getrennten Konten ist nicht nachgewiesen. |
| Sharing-Reservierung | `src/features/kreislauf/api.ts` (Blob `364622fa732981930557ff7838394ecd64393af7`), `reserveListing()`: legt eine Buchung mit Status `reserved` an, setzt das Inserat auf `booked` und erzeugt einen `escrow_cases`-Datensatz. | Die Reservierung sperrt das Inserat, aber bucht keinen GWP-Betrag auf ein Treuhandkonto und zieht kein Guthaben ab. |
| Sharing-Übergabe | `transitionBooking()` prüft das verfügbare Guthaben und belastet/verbucht es erst beim Übergang zur Übergabe. | Zwischen Reservierung und Übergabe existiert keine echte GWP-Haltebuchung; ein späterer Abschluss kann an inzwischen verändertem Guthaben scheitern. |
| Hoher Tauschwert | `releaseEscrow()` prüft beim Freigabeschritt den aktuellen Kontostand und schreibt dann die Transferbuchung. | Auch hier ist keine vorgelagerte atomare GWP-Reservierung belegt. |
| Generische Treuhandfreigabe | Der generische Zweig von `releaseEscrow()` setzt den Status eines passenden `escrow_cases`-Datensatzes auf `released`; der spezielle Hochwertpfad führt zusätzlich die GWP-Transferlogik aus. | Der Statusdatensatz allein ist kein universeller GWP-Hold-/Release-Mechanismus. |
| Produktvokabular | Laufzeitcode und Schema verwenden weiterhin `karma_balance`, `amount_karma` und Karma-Ereignisse. | Die Umstellung auf GWP ist fachlich spezifiziert, aber nicht als vollständige Code-/Schemaumstellung belegt. |

**Geprüfte Quellpfade auf dem aktuellen `main`:**
- [Migration 0002](https://github.com/mouzzlii/Kreislauf/blob/5380268cb748c400646b9b926d80b015cc8e1cfe/migrations/0002_kreislauf.sql)
- [Migration 0003](https://github.com/mouzzlii/Kreislauf/blob/5380268cb748c400646b9b926d80b015cc8e1cfe/migrations/0003_kreislauf_v2.sql)
- [API / Buchungs- und Treuhandabläufe](https://github.com/mouzzlii/Kreislauf/blob/5380268cb748c400646b9b926d80b015cc8e1cfe/src/features/kreislauf/api.ts)

**Audit-Grenze:** Read-only-Prüfung von Quellcode und Migrationen; keine Datenbankabfrage, kein Mehrbenutzertest, keine Migration, kein Penetrationstest und keine Rechtsfreigabe. Die GWP-/Treuhand-Spezifikation bleibt Produktziel und Spezifikation, nicht Implementierungsnachweis.
