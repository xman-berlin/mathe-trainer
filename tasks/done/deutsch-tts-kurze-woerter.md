# Deutsche TTS: kurze Wörter klarer ansagen

Rechtschreib-Wörter wie „hebt“ sind als Einzelwort oft schwer zu verstehen. Die Ansage soll das Wort in einem deutschen Satzrahmen sprechen und danach langsamer wiederholen. Buchstabieren bleibt tabu, sonst wäre die Schreibweise verraten.

## Umsetzung

- [x] Satzrahmen für deutsche Rechtschreib-Wörter (`Schreibe das Wort: hebt.`)
- [x] Zweite, langsamere Wiederholung nur des Wortes
- [x] Anhören-Button nutzt dieselbe Ansage
- [x] Englisch-TTS bleibt beim einzelnen Prompt
- [x] Unit-Tests für Satzrahmen und Wiedergabe-Reihenfolge
- [x] Browser-Test der Rechtschreibseite
- [x] Lint, Build, Unit-Tests, E2E

## Review

German spelling TTS now speaks a carrier sentence (`Schreibe das Wort: hebt.`) and then repeats the isolated word more slowly. Letter-by-letter spelling is still avoided. English TTS stays on the single prompt.

No deviations from the plan. Local browser check confirmed the two-part announcement for `hebt`.

Completed: 2027-01-01
