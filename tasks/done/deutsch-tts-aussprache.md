# Deutsche TTS-Aussprache

## Ziel

Deutsche Rechtschreib-Wörter sollen natürlich und korrekt vorgelesen werden.

## Befund

- TTS läuft über die Browser-Web-Speech-API (`speechSynthesis`) in `DeutschRechtschreibungComponent.playWord()`.
- Bisher nur `utt.lang = 'de-DE'` und `utt.rate = 0.85` — keine Stimmauswahl.
- Stimmen laden in Chromium asynchron; die erste `speak()`-Runde kann ohne deutsche Stimme laufen.
- `index.html` hatte `lang="en"`, was die Fallback-Stimme beeinflussen kann.

## Umsetzung

- [x] `SpeechService` mit Stimmauswahl, `voiceschanged`-Warten und deutscher Textaufbereitung
- [x] Rechtschreibung (und Englisch-TTS) auf den Service umstellen
- [x] Dokument-Sprache auf `de` setzen
- [x] Unit-Tests für Stimmauswahl und `playWord`
- [x] Lint, Build, Unit-Tests
- [x] Browser-Check der Rechtschreibseite

## Review

Shipped 2026-12-28.

Deutsche Wörter werden weiter über die Browser-Web-Speech-API vorgelesen, jetzt aber über `SpeechService`: passende deutsche Stimme, Warten auf `voiceschanged`, Aufbereitung einzelner Wörter (`HUND` → `Hund.`). Dokument-Sprache ist `de`. Abweichung: Headless-Chrome in dieser Umgebung liefert keine Systemstimmen; die Stimmauswahl ist per Unit-Test abgesichert, die Rechtschreibseite spricht mit `de-DE`.
