# Kacheln nach Tagesziel, Übung-Zahlenraum, Zurück-Button

Category tiles sort by the current daily goal. Mathe-Übung takes its number range from the difficulty level. Practice and category pages share one Zurück placement.

## Umsetzung

- [x] Sort helper: higher daily goal first, goal 0 last, equal goals keep catalog order
- [x] Dynamic sort on Mathe, Uhrzeit, and Sachkunde overviews from current goals
- [x] Remove Mathe overview Zahlenraum control; Übung uses the level range
- [x] Unify Zurück on practice and category pages (landscape/desktop top-left, portrait bottom-left)
- [x] Unit- and E2E-Tests
- [x] Browser-Test Portrait and Landscape
- [x] Lint, Typecheck/Build, Unit-Tests, E2E

## Review

**Datum:** 2026-12-27

**Shipped:**
- Category tiles sort by the current daily goal (higher first). Goal 0 tiles stay at the bottom. Equal goals keep catalog order. Saving new goals updates the order immediately. The goal editor stays in catalog order.
- Mathe-Übung takes the Zahlenraum from the current difficulty level. The separate overview Zahlenraum setting is gone. Sachaufgaben, Zahlenreihen, and Wechselgeld already followed their levels.
- Practice and category pages share one Zurück placement: top-left on landscape/desktop, bottom-left in portrait. Games keep the header back control; admin pages keep the toolbar link.

**Abweichungen:**
- `StatsService` still stores and syncs `mathNumberRange`; the overview UI no longer reads or writes it.
- Empty-state “Zurück zur Übersicht” buttons use `empty-back-btn` so they stay in the page flow.

**Qualität:** Lint, Production-Build, 889 Unit-Tests, 114 E2E-Tests (2 skipped). Portrait and Landscape in der laufenden App geprüft.
