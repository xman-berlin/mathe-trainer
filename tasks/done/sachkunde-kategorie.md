# Sachkunde-Kategorie

Neue Kategorie **Sachkunde** mit Wiener Gemeindebezirken, Bundesländern/Landeshauptstädten sowie den umgezogenen Übungen Monate, Wochentage und Alphabet.

## Hinweise zum Bestand

- Monate, Wochentage und Alphabet lagen unter `/deutsch/…` (nicht unter Mathe). Sie wurden nach Sachkunde verschoben.
- Statistik-Keys `deutsch-wochentage`, `deutsch-monate`, `deutsch-alphabet` und die zugehörigen Tagesziel-IDs bleiben erhalten, damit vorhandener Fortschritt nicht verloren geht.
- Wechselgeld im Repo verwendet die Schreibweise **Klagenfurt** (nicht „Klagenfurt am Wörthersee“).

## Umsetzung

- [x] Kategorie Sachkunde: Home-Kachel, Übersicht mit Statistik und einstellbaren Tageszielen
- [x] Übungsmodus Wiener Gemeindebezirke (beide Richtungen, 5 Optionen, Default 10 Aufgaben)
- [x] Übungsmodus Bundesland ↔ Landeshauptstadt (beide Richtungen, 5 Optionen, Default 10 Aufgaben)
- [x] Monate, Wochentage, Alphabet nach Sachkunde verschieben (inkl. Redirects von `/deutsch/…`)
- [x] Landscape: Aufgabe links, Auswahl rechts
- [x] Unit- und E2E-Tests
- [x] Browser-Test Portrait und Landscape
- [x] Lint, Typecheck/Build, Unit-Tests, E2E

## Review

**Datum:** 2026-12-21

**Shipped:**
- Neue Home-Kategorie Sachkunde mit Übersicht, Statistik und einstellbaren Tageszielen (Default-Summe 35).
- Quiz Wiener Gemeindebezirke und Bundesland ↔ Landeshauptstadt, jeweils beide Richtungen, 5 eindeutige Optionen, Default-Runde 10 (einstellbar 5/10/15/20).
- Monate, Wochentage und Alphabet von Deutsch nach Sachkunde verschoben; alte `/deutsch/…`-URLs leiten um.
- Landscape: Aufgabe links, Auswahl rechts.

**Abweichungen:**
- Die Sequence-Übungen lagen im aktuellen Repo unter Deutsch, nicht unter Mathe.
- Klagenfurt statt „Klagenfurt am Wörthersee“, passend zur bestehenden Wechselgeld-Schreibweise.
- Sequence-Statistik-Keys und Tagesziel-IDs bleiben `deutsch-*` für Kompatibilität.

**Qualität:** Lint, Typecheck, Production-Build, 887 Unit-Tests, 118 E2E-Tests (2 skipped). Portrait und Landscape in der laufenden App geprüft.
