import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  SpeechService,
  pickBestVoice,
  prepareSpokenText,
  scoreVoiceForLang,
  type SpeechVoiceLike,
} from './speech.service';

describe('speech helpers', () => {
  it('prepares German all-caps words so TTS does not spell them', () => {
    expect(prepareSpokenText('HUND', 'de-DE')).toBe('Hund.');
  });

  it('keeps mixed-case German nouns and adds a declarative period', () => {
    expect(prepareSpokenText('  Katze  ', 'de-DE')).toBe('Katze.');
  });

  it('does not rewrite English prompts beyond trimming and a period', () => {
    expect(prepareSpokenText('DOG', 'en-GB')).toBe('DOG.');
  });

  it('scores a matching German voice above an English default voice', () => {
    const german = { name: 'Google Deutsch', lang: 'de-DE' };
    const english = { name: 'Google US English', lang: 'en-US', default: true };
    expect(scoreVoiceForLang(german, 'de-DE')).toBeGreaterThan(scoreVoiceForLang(english, 'de-DE'));
  });

  it('prefers de-DE over de-AT when German (Germany) is requested', () => {
    const voices: SpeechVoiceLike[] = [
      { name: 'Deutsch Österreich', lang: 'de-AT' },
      { name: 'Google Deutsch', lang: 'de-DE' },
    ];
    expect(pickBestVoice(voices, 'de-DE')?.lang).toBe('de-DE');
  });

  it('falls back to another German voice when de-DE is missing', () => {
    const voices: SpeechVoiceLike[] = [
      { name: 'English', lang: 'en-US', default: true },
      { name: 'Anna', lang: 'de_AT' },
    ];
    expect(pickBestVoice(voices, 'de-DE')?.name).toBe('Anna');
  });

  it('returns null when no voice matches the requested language', () => {
    expect(pickBestVoice([{ name: 'English', lang: 'en-US' }], 'de-DE')).toBeNull();
  });

  it('penalises robotic espeak voices', () => {
    const natural = { name: 'Google Deutsch', lang: 'de-DE' };
    const robotic = { name: 'espeak-ng Deutsch', lang: 'de-DE' };
    expect(scoreVoiceForLang(natural, 'de-DE')).toBeGreaterThan(scoreVoiceForLang(robotic, 'de-DE'));
  });
});

describe('SpeechService', () => {
  let service: SpeechService;
  let spoken: SpeechSynthesisUtterance[];

  function waitForSpeech(timeoutMs = 2000): Promise<SpeechSynthesisUtterance> {
    return new Promise((resolve, reject) => {
      const started = Date.now();
      const tick = (): void => {
        if (spoken.length > 0) {
          resolve(spoken[0]);
          return;
        }
        if (Date.now() - started > timeoutMs) {
          reject(new Error('Timed out waiting for speech'));
          return;
        }
        setTimeout(tick, 20);
      };
      tick();
    });
  }

  beforeEach(() => {
    spoken = [];
    spyOn(speechSynthesis, 'cancel').and.callThrough();
    spyOn(speechSynthesis, 'speak').and.callFake((utterance: SpeechSynthesisUtterance) => {
      spoken.push(utterance);
    });

    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), SpeechService],
    });
    service = TestBed.inject(SpeechService);
  });

  afterEach(() => {
    service.cancel();
  });

  it('speaks German words with de-DE and a German voice when available', async () => {
    service.speak('Straße', 'de-DE');
    const utterance = await waitForSpeech();

    expect(speechSynthesis.cancel).toHaveBeenCalled();
    expect(utterance.text).toBe('Straße.');
    expect(utterance.lang.toLowerCase().replace('_', '-')).toContain('de');
    expect(utterance.rate).toBeCloseTo(0.85, 5);
    if (utterance.voice) {
      expect(utterance.voice.lang.toLowerCase().replace('_', '-').startsWith('de')).toBeTrue();
    }
  });

  it('speaks English prompts with an English language tag', async () => {
    service.speak('apple', 'en-GB');
    const utterance = await waitForSpeech();

    expect(utterance.text).toBe('apple.');
    expect(utterance.lang.toLowerCase().replace('_', '-')).toContain('en');
  });

  it('does not speak after cancel', async () => {
    service.speak('Hund', 'de-DE');
    service.cancel();
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(spoken.length).toBe(0);
  });
});
