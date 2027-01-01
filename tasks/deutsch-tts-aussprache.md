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
- [ ] Unit-Tests für Stimmauswahl und `playWord`
- [ ] Lint, Build, Unit-Tests
- [ ] Browser-Check der Rechtschreibseite
