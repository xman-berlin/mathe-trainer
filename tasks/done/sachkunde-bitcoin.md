# Sachkunde: Bitcoin-Grundlagen

Eine neue Kachel **Bitcoin** in der Sachkunde-Übersicht. Multiple Choice mit 5 Optionen, für die 3. Klasse: kurze Fragen, feste Fakten, kein Kurs, kein Kaufen, kein Mining.

## Verhalten

- Eine Frage pro Aufgabe, zufällig aus der Liste.
- 5 eindeutige Antwortmöglichkeiten.
- Dieselbe Frage kommt nicht direkt hintereinander.
- Die offene Aufgabe bleibt in localStorage, bis sie beantwortet ist.
- Keine Rundenwahl; die Länge steuert das Tagesziel. Default 5, weil der Fragenvorrat klein ist.
- Landscape: Frage links, Auswahl rechts. Portrait gestapelt.
- UI-Texte Deutsch, kurze Sätze.

Route `/sachkunde/bitcoin`, Katalog-ID `sachkunde-bitcoin`, Statistik-Key `sachkunde-bitcoin`.

Die Home-Summe von Sachkunde steigt um das Default-Ziel. Wenn Europa und Welt schon drin sind, von 55 auf 60, sonst von 35 auf 40. `e2e/tagesziele.spec.ts` muss die aktuelle Summe treffen.

## Fragen

Zahlen als Wörter in der Frage, damit ein Drittklässler sie lesen kann. Die richtige Antwort ist die kurze Form.

| Frage | Richtig | Falsche Optionen |
|---|---|---|
| Wie viele Bitcoins gibt es höchstens? | 21 Millionen | 21 Tausend, 100 Millionen, 1 Million, 50 Millionen |
| Wie heißt die kleinste Einheit von Bitcoin? | Satoshi | Cent, Euro, Groschen, Bitcoin |
| Wie viele Satoshis sind ein Bitcoin? | 100 Millionen | 100, 1000, 1 Million, 21 Millionen |
| Ist ein Satoshi größer oder kleiner als ein Bitcoin? | kleiner | größer, gleich groß, doppelt so groß, halb so groß |
| Kann man einen Bitcoin in kleinere Stücke teilen? | Ja | Nein, Nur in zwei Hälften, Nur ganze Bitcoins, Nur in Cent |
| Was ist Bitcoin? | digitales Geld | Papiergeld, eine Münze zum Anfassen, eine Briefmarke, ein Spielzeug |
| Kann man Bitcoin wie eine Münze in der Hand halten? | Nein | Ja, Nur am Wochenende, Nur in Österreich, Nur als Schein |
| Wie heißt der Erfinder von Bitcoin? | Satoshi Nakamoto | Albert Einstein, ein König, eine Bank, niemand hat einen Namen |
| In welchem Jahr startete Bitcoin? | 2009 | 1990, 2000, 2015, 2020 |
| Wie heißt die Liste, in der die Bitcoin-Überweisungen stehen? | Blockchain | Tagebuch, Stundenplan, Telefonbuch, Einkaufszettel |
| Wie heißt die digitale Geldbörse für Bitcoin? | Wallet | Sparschwein, Schultasche, Briefkasten, Federmappe |
| Gehört Bitcoin einem Land oder einer Bank? | Nein | Ja, nur Österreich, Ja, nur einer Bank, Ja, nur der Schule |
| Darf man sein geheimes Bitcoin-Passwort weitergeben? | Nein | Ja, an Freunde, Ja, an die Klasse, Ja, im Internet, Ja, an Fremde |
| Was ist mehr: 1 Bitcoin oder 1 Satoshi? | 1 Bitcoin | 1 Satoshi, beide gleich, 1 Cent, 1 Euro |

„Satoshi“ kommt zweimal vor: als Einheit und im Namen des Erfinders. Das darf die App in der Erklärung nach einer falschen Antwort kurz sagen, nicht als eigene Rechenaufgabe.

Nicht aufnehmen: Preis, Gewinn, Kaufen, Mining, Halving, Börsen, Kurse.

## Umsetzung

- [x] Feste Fragenliste mit 5 Optionen
- [x] Kachel auf der Sachkunde-Übersicht, Route, Katalog, Tagesziel
- [x] Quiz im gleichen Ablauf wie die anderen Sachkunde-Fragen: keine direkte Wiederholung, offene Aufgabe bleibt erhalten
- [x] Stats und Home-Summe
- [x] Unit-Tests für Fragen, Optionen und Persistenz
- [x] E2E: Klick von Home über die Übersicht in die Übung
- [x] Browser-Test Portrait und Landscape
- [x] Lint, Build, Unit-Tests, E2E

## Review

**Datum:** 2026-12-27

**Shipped:**
- Neue Sachkunde-Kachel Bitcoin mit Route `/sachkunde/bitcoin`, Katalog-ID und Statistik-Key `sachkunde-bitcoin`, Default-Tagesziel 5.
- 14 Multiple-Choice-Fragen für die 3. Klasse zu Höchstmenge, Satoshi, Wallet, Blockchain und sicherem Umgang. Kein Kurs, kein Kaufen, kein Mining.
- Gleicher Ablauf wie die anderen Sachkunde-Quizzes: 5 Optionen, keine direkte Wiederholung, offene Aufgabe bleibt in localStorage.
- Nach einer falschen Satoshi-Antwort erklärt die App kurz, dass Satoshi die kleinste Einheit und Teil des Erfindernamens ist.
- Sachkunde-Home-Summe steigt von 35 auf 40.

**Abweichungen:**
- Die Frage „Gehört Bitcoin einem Land oder einer Bank?“ hatte im Plan nur drei falsche Optionen. Für fünf eindeutige Antworten kam „Ja, allen Ländern“ dazu.

**Qualität:** Lint, Production-Build, 895 Unit-Tests, 114 E2E-Tests (2 skipped). Portrait und Landscape in der laufenden App geprüft.
