# Sachkunde-Kategorie

Neue Kategorie **Sachkunde** mit Wiener Gemeindebezirken, Bundesländern/Landeshauptstädten sowie den umgezogenen Übungen Monate, Wochentage und Alphabet.

## Hinweise zum Bestand

- Monate, Wochentage und Alphabet lagen unter `/deutsch/…` (nicht unter Mathe). Sie wurden nach Sachkunde verschoben.
- Statistik-Keys `deutsch-wochentage`, `deutsch-monate`, `deutsch-alphabet` und die zugehörigen Tagesziel-IDs bleiben erhalten, damit vorhandener Fortschritt nicht verloren geht.
- Wechselgeld im Repo verwendet die Schreibweise **Klagenfurt** (nicht „Klagenfurt am Wörthersee“).

## Umsetzung

- [x] Kategorie Sachkunde: Home-Kachel, Übersicht mit Statistik und einstellbaren Tageszielen
- [x] Übungsmodus Wiener Gemeindebezirke (gemischte Richtung, 5 Optionen, keine Rundenwahl)
- [x] Übungsmodus Bundesland ↔ Landeshauptstadt (gemischte Richtung, 5 Optionen, keine Rundenwahl)
- [x] Offene Quiz-Aufgabe bleibt beim Verlassen erhalten; derselbe Bezirk/dasselbe Bundesland kommt nicht direkt noch einmal
- [x] Monate, Wochentage, Alphabet nach Sachkunde verschieben (inkl. Redirects von `/deutsch/…`)
- [x] Landscape: Aufgabe links, Auswahl rechts
- [x] Unit- und E2E-Tests
- [x] Browser-Test Portrait und Landscape
- [x] Lint, Typecheck/Build, Unit-Tests, E2E

## Review

**Datum:** 2026-12-21

**Shipped:**
- Neue Home-Kategorie Sachkunde mit Übersicht, Statistik und einstellbaren Tageszielen (Default-Summe 35).
- Quiz Wiener Gemeindebezirke und Bundesland ↔ Landeshauptstadt, gemischte Fragerichtung, 5 eindeutige Optionen. Keine Richtungs- und keine Rundenwahl; die Länge steuert das Tagesziel.
- Dieselbe Aufgabe (derselbe Bezirk bzw. dasselbe Bundesland) kommt nicht direkt hintereinander.
- Die offene Quiz-Aufgabe bleibt in localStorage, bis sie beantwortet ist.
- Monate, Wochentage und Alphabet von Deutsch nach Sachkunde verschoben; alte `/deutsch/…`-URLs leiten um.
- Landscape: Aufgabe links, Auswahl rechts.

**Abweichungen:**
- Die Sequence-Übungen lagen im aktuellen Repo unter Deutsch, nicht unter Mathe.
- Klagenfurt statt „Klagenfurt am Wörthersee“, passend zur bestehenden Wechselgeld-Schreibweise.
- Sequence-Statistik-Keys und Tagesziel-IDs bleiben `deutsch-*` für Kompatibilität.
- Nach lokalem Test: Richtungswahl und Rundenlänge entfernt. Die Runde war doppelt zum Tagesziel, und Kinder konnten die Aufgabe durch Verlassen wechseln.

**Qualität:** Lint, Production-Build, 895 Unit-Tests, 119 E2E-Tests (2 skipped). Portrait und Landscape in der laufenden App geprüft.
