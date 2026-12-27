# Lessons

## 2026-04-04 — commit-and-push skill: always run ALL quality gates before committing

**Mistake**: After fixing the `basePath` signal bug and adding E2E navigation tests, I committed and pushed without running `npm run lint`, `npm run build`, and `npm run test` first. The `commit-and-push` skill explicitly requires running ALL gates (lint → build → unit tests → E2E) in Phase 2 before committing.

**Rule**: Before ANY commit, always run the full gate sequence defined in the `commit-and-push` skill:
1. `npm run lint`
2. `npm run build`
3. `npm run test -- --watch=false`
4. `npx playwright test` (if E2E tests exist)

Only after ALL pass → commit → push → verify CI.

**Why it matters**: Skipping gates risks pushing broken code. CI will catch it eventually, but that wastes time and pollutes the commit history with fix-up commits.

## 2026-05-11 — Feature plans must include browser testing and test generation steps

**Rule**: Every new feature plan file (`tasks/<feature>.md`) must include the following steps in the implementation checklist, in this order:

1. **Browser-test the implemented feature manually** — navigate to the relevant page, exercise the new functionality, verify it looks and behaves correctly
2. **Write unit tests** for all new service methods, signals, and component logic
3. **Write e2e tests** for the user-facing flow
4. **Run the full test suite** (`npm run test -- --watch=false` + `npx playwright test`) and verify ALL tests — including pre-existing ones — still pass

**Why it matters**: During the Zahlenraum feature, tests for newly added signals were missing from mocks in other components' specs, causing pre-existing tests to break. Browser testing catches UI regressions early. Running the full suite (not just the new spec file) is required to catch mock gaps in other specs.

## 2026-05-12 — Division operand semantics: operandA is dividend, answer is quotient

**Mistake**: When fixing multiplication to check `answer <= maxValue` (so the product stays in range), I incorrectly extended the same logic to division. For division, `operandA` is the **dividend** and `answer` is the **quotient** — the existing contract (and tests) check `operandA <= maxValue`, not `answer`.

**Rule**: For multiplication, cap `answer` (= product). For division, cap `operandA` (= dividend). Always verify the semantics of `operandA/operandB/answer` per operation type before changing range-check logic.

## 2026-06-16 — Neuen Feature-Plan immer sofort in tasks/todo.md eintragen

**Mistake**: Rechenhaus-Plan in `tasks/rechenhaus.md` erstellt, ohne den Eintrag in `tasks/todo.md` hinzuzufügen.

**Rule**: Jedes Mal wenn eine neue `tasks/<feature>.md` erstellt wird, sofort eine Zeile in `tasks/todo.md` ergänzen. Die todo.md ist der Index — sie ist wertlos wenn sie unvollständig ist.

## 2026-09-02 — Dev-Server vor lokalem Test immer neu starten

**Rule**: Vor lokalem Browser-Test (und damit vor commit-and-push): laufenden Dev-Server stoppen (`npx kill-port 4200`), Branch prüfen, `npm run start:poll` neu starten, erst nach User-OK committen/pushen. Ein alter Hintergrund-Server kann einen veralteten Branch/Build ausliefern.

**Cursor rule**: `.cursor/rules/local-test-before-commit.mdc` (`alwaysApply: true`)

## 2026-09-04 — Two-step Sachaufgaben: final number only, not worksheet fields

**Mistake**: First implementation asked for Rechnung + Antwortsatz on multi-step word problems.

**Rule**: For Schlaufuchs Sachaufgaben, multi-step templates still require intermediate thinking in the story, but the child only enters the final numeric result via the shared keypad — same UX as classic one-step stories. Keep two-step templates in the same type mix (`2+` with `+ − × ÷`).

## 2026-09-10 — After commit-and-push: always finish task cleanup

**Mistake**: Vocab-session-variety and related fixes were committed, pushed, merged, and deployed, but the task file stayed in `tasks/` and `tasks/todo.md` was not updated.

**Rule**: Immediately after a successful commit-and-push (and merge/deploy when that is part of the request), close out the feature paperwork in the same session:
1. Add/complete `## Review` on the task file
2. Move `tasks/<feature>.md` → `tasks/done/<feature>.md`
3. Remove the feature row from `tasks/todo.md`
4. Commit and push that cleanup (small `chore:` / `docs:` commit is fine)

Do not leave “what's next?” suggestions that include cleanup that should already have been done.

## 2026-09-22 — Adaptive +/− levels vs Zahlenraum setting

**Mistake**: Löwe/Drache generators produced 1000er tasks, but `generateProblem` filtered them out when `mathNumberRange` was still 100 — only ≤100 reviews survived, so Drache never showed 1000er problems.

**Rule**: For addition/subtraction, effective max must be at least the level's Zahlenraum (`minZahlenraumForAddSub`). Level 5–6 require 100–1000. Review mix for those levels must draw from 1–4 (≤100), not from other 1000er patterns.

## 2026-09-28 — Subtraction Löwe/Drache ≠ Addition patterns

**Mistake**: Assumed +/− share the same Löwe/Drache patterns (hundreds-only / ones=0). Klasse-3 curriculum for Subtraktion is different: reine Hunderter + ohne Unterschreitung, then Zehner-/Hunderterunterschreitung.

**Rule**: Keep addition and subtraction generators separate at levels 5–6; mirror curriculum language (Unterschreitung), not addition carry patterns.

## 2026-09-28 — Division mirrors Multiplication (6 tiers)

**Mistake**: Division stayed at 4 ad-hoc dividend caps (≤25/100/200/1000) while Multiplication followed Klasse-3 Einmaleins → Zehner.

**Rule**: Division uses the same 6-tier shape: kleines Einsdurcheins (1–3, dividend ≤ 100), then Zehner-Division ohne Rest (4–6, single-digit divisor, tens quotient). Keep `MAX_LEVELS.division = 6`.

## 2026-09-28 — Persist unsolved Math practice problem

**Rule**: Practice-mode Mathe (`/mathe/uebung`) must resume the same unsolved problem after leave/re-enter (localStorage via `PendingMathProblemService`). Clear on submit; save on each new generate. Time trial stays ephemeral.

## 2026-11-12 — Persist unsolved Sachaufgaben

**Rule**: Same resume pattern for `/mathe/sachaufgaben` via `PendingWordProblemService` (`schlaufuchs-pending-word-problem`). Store the full `WordProblem` (one-step or two-step); clear on answer; restore before generating a new one.

## 2026-09-29 — Goal tile borders mean status, not category color

**Mistake**: Home/category exercise cards kept distinct colored borders (blue/purple/green/…) while completed goals also turned green — two competing meanings for the same visual channel.

**Rule**: Incomplete goal tiles use a neutral gray border (category identity via soft background wash only). Green border (+ check) means the tile/category Tagesziel is done. Do not reuse border color for category branding once goals exist.

## 2026-09-29 — E2E: do not match home cards with /Deutsch/

**Mistake**: `getByRole('link', { name: /Deutsch/ })` also matched the Englisch card because accessible name includes copy like „deutsche Bedeutung“.

**Rule**: Prefer `a.category-card.vokabeln-card` / `.englisch-card` (or an emoji-anchored name) for home category links, same pattern as `navigation.spec.ts`.

## 2026-11-12 — loadFromServer must merge local stats, never overwrite with empty server

**Mistake**: `StatsService.loadFromServer` replaced local `byType` / lifetime with server payloads. When Supabase/Docker was down, answers lived only in localStorage; after DB came back, empty server stats wiped the local cache on reload.

**Rule**: Always merge local + server with per-counter `Math.max`, then `syncToServer` so offline progress is uploaded. Never assign server stats blindly over local memory/localStorage.

## 2026-11-12 — DifficultyService needs localStorage + merge too

**Mistake**: Difficulty lived only in memory + Supabase. Offline progress never cached; empty `loadForUser` reset to defaults (Zahlenreihen → Fuchs) while pending hard problems still showed.

**Rule**: Cache `difficulty_levels` per user in localStorage, merge with remote (higher level / streak wins), push when local is ahead. Pending exercises may call `ensureAtLeast` to recover tier from a harder saved problem.

## 2026-11-20 — finish-feature: merge PR when CI is green

**Rule**: When the user asks to finish a feature (`finish-feature` / „Feature fertig“), after quality gates + commit + push + PR: if CI is green and the PR is mergeable, **merge the PR** (and delete the feature branch). Do not leave a finished, CI-green PR open waiting for a separate „merge?“ ask.

## 2026-11-20 — Auto-mix Mathe: drop Einmaleins Reihe chips with type selector

**Mistake**: After locking practice to auto-mix (+/−/×/÷), the „Reihe:“ multiplier chips stayed for ×/÷ and cluttered iPad landscape (overlap + unused control).

**Rule**: When practice no longer lets kids pick operation types, do not keep a manual Einmaleins-row filter either — difficulty levels already gate the number ranges.

## 2026-11-20 — Flex+Grid: align-content start or title sits in a stretched row gap

**Mistake**: Landscape `.exercise-content` used `flex: 1` + CSS Grid with default `align-content: stretch`. Auto rows expanded to fill the viewport, so the title row became ~240px tall and Aufgabe/Keypad floated far below the title.

**Rule**: Exercise workspaces that grow with `flex: 1` must set `align-content: start` (never leave stretch).

## 2026-11-20 — One Mathe shell: Zahlenreihen layout for all three

**Mistake**: Mathe Übung got a custom header band while Zahlenreihen/Sachaufgaben kept absolute back + `margin-top: 3rem` — titles sat at different heights.

**Rule**: All Mathe practice screens use shared `styles/_exercise-shell.scss` (`.ex-shell` / Zahlenreihen structure: absolute back, title inside `.exercise-content`, landscape left=task+status / right=answer).

## 2026-11-27 — Daily goal 0 must stick (skip tile)

**Mistake**: `clampDailyGoal` used `Math.max(1, …)` and inputs had `min="1"`, so setting a tile to 0 always jumped back to 1.

**Rule**: Allow 0 as “no target today” for that exercise. Keep max 100. Category reached = all tiles with goal &gt; 0 met; all-zero category is not reached (no bonus).

## 2026-12-27 — Zurück-Button: gleiche Ecke auf allen Übungs- und Übersichtsseiten

**Mistake**: Übersichten setzten „← Zurück“ an den Fensterrand, Übungen in einen zentrierten Container. Im Hochformat lag der Button je nach Seite oben oder unten.

**Rule**: Practice and category pages use one placement: landscape/desktop top-left of the viewport, portrait bottom-left. Game headers and admin toolbars may keep their own back control.

## 2026-12-27 — Mathe-Übung: Stufe definiert den Zahlenraum

**Mistake**: A separate „Zahlenraum: bis …“ setting on the Mathe overview only fed Übung, while Sachaufgaben/Zahlenreihen/Wechselgeld already followed their levels. Higher +/− and ×/÷ levels also overrode a smaller setting.

**Rule**: Mathe-Übung takes the Zahlenraum from the current difficulty level. Do not add a second user Zahlenraum control. Zeitrennen is disabled and does not keep that setting alive.

## 2026-12-21 — Sachkunde quizzes: mix direction, no rounds, persist the open task

**Mistake**: Bezirke and Bundesländer shipped with a direction toggle and a round-size control. The same district could appear twice in a row, and leaving the page rolled a new question.

**Rule**: Sachkunde multiple-choice (Bezirke, Bundesländer) mixes both question directions with no toggle. Do not add a round length; the daily goal already sets how many answers count. Never place the same district or state on two consecutive questions. Persist the unsolved question (localStorage) and restore it on re-entry; clear it only after the answer is submitted.
