# Feature: Wechselgeld (Monopoly-Stil)

## Ziel

Neue Mathe-Übung unter `/mathe/wechselgeld`: Wechselgeld berechnen wie beim Monopoly.
Beispiel: Eine Straße kostet 220€. Du gibst 500€. Wie viel Wechselgeld bekommst du? → 280€.

Eigener Stats-Key `wechselgeld`, eigene Schwierigkeitsadaption, eigene Tagesziel-Kachel.

---

## Spielmechanik

- Kind sieht eine Monopoly-ähnliche Kaufsituation (Straße, Bahnhof, Werk, …)
- Preis und gezahlter Betrag sind vorgegeben
- Antwort = Wechselgeld = Zahlung − Preis
- Nur die finale Zahl über das Nummernpad (wie Sachaufgaben)
- Keypad max. 3 Stellen → Wechselgeld/Beträge ≤ 999

---

## Schwierigkeit (5 Stufen, Default Fuchs = 2)

| Level | Preise | Typische Zahlung | Wechselgeld |
|-------|--------|------------------|-------------|
| 1 Maus | 10–60 | 50 / 100 | ≤ 50, oft „glatt“ |
| 2 Fuchs | 60–140 | 100 / 200 | ≤ 100 |
| 3 Wolf | 140–260 | 200 / 500 | ≤ 200 |
| 4 Adler | 200–350 | 500 | ≤ 300 |
| 5 Löwe | 220–400 | 500 | bis ~280, gemischte Zehner |

Preise orientieren sich an klassischen Monopoly-Straßen-/Bahnhofspreisen (60, 80, 100, …, 400).

---

## Checklist

- [x] Feature-Branch `cursor/mathe-wechselgeld-956b`
- [x] Generator `wechselgeld-generator.service.ts` (+ Spec)
- [x] Pending-Service `pending-wechselgeld.service.ts` (+ Spec)
- [x] Component `wechselgeld-exercise/` (TS/HTML/SCSS/Spec) — Sachaufgaben-Shell
- [x] Route `/mathe/wechselgeld`
- [x] Mathe-Übersichtskachel
- [x] Catalog tile `math-wechselgeld` (Tagesziel default 5)
- [x] Stats / Difficulty / Achievements verdrahten
- [x] Browser-Test manuell
- [x] Unit-Tests
- [x] E2E (navigation + Flow)
- [x] Full suite: lint, build, test, e2e
- [x] Commit / Push / PR

---

## Dateien

**Neu**
- `src/app/services/wechselgeld-generator.service.ts` (+ `.spec.ts`)
- `src/app/services/pending-wechselgeld.service.ts` (+ `.spec.ts`)
- `src/app/components/wechselgeld-exercise/` (`.ts` `.html` `.scss` `.spec.ts`)
- `e2e/mathe-wechselgeld.spec.ts`

**Ändern**
- `src/app/app.routes.ts`
- `src/app/components/category-overview/category-overview.html` + `.ts`
- `src/app/models/practice-exercise.catalog.ts`
- `src/app/services/stats.service.ts`
- `src/app/models/user.model.ts`
- `src/app/services/difficulty.service.ts`
- `src/app/components/achievements/achievements.component.ts` (+ Spec)
- `e2e/navigation.spec.ts`
- `tasks/todo.md`

---

## Review

Shipped in PR #64 (merged 2026-12-12).

- Mathe tile `/mathe/wechselgeld`: Monopoly-style change-making (price vs. payment → Wechselgeld)
- Own stats key `wechselgeld`, difficulty `wechselgeld` (Maus–Löwe, default Fuchs), daily goal tile `math-wechselgeld` (default 5), medals, coins/daily bonus via `recordResult`
- Pending resume, unit + e2e coverage; CI fix updated `tagesziele.spec.ts` for Mathe roll-up 30

Deviations: Collector badges (Bronze/Silber/Gold-Sammler) still omit Wechselgeld — same as Zahlenreihen. No new DB tables.
