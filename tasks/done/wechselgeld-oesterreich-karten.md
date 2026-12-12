# Feature: Wechselgeld — Österreich-Karten

## Ziel

Wechselgeld nutzt die **österreichische Monopoly-Grundversion** (echte Straßennamen)
und zeigt pro Aufgabe eine **Besitztumskarte** (Farbgruppe) plus eine **Zahlungsschein-Karte**.

## Checklist

- [x] Generator: AT-Straßen/Bahnhöfe/Werke + Farbgruppen + Städte
- [x] UI: Deed-Card + Bill-Card
- [x] Pending/Specs/E2E anpassen
- [x] Browser-Test
- [x] Lint / Build / Test / E2E
- [x] Commit / Push / PR

---

## Review

Shipped in PR #66 (merged 2026-12-12).

- Austrian Monopoly board streets/stations/utilities with city labels and color groups
- UI: title-deed card + payment bill card per task
- Pending payload now requires `colorGroup` + `city` (legacy clears)

Deviations: none material.
