import { Injectable } from '@angular/core';

const DEFAULT_RATE = 0.85;
const SPELLING_WORD_RATE = 0.72;
const VOICES_TIMEOUT_MS = 1500;
const SEQUENCE_GAP_MS = 280;

export interface SpeakOptions {
  rate?: number;
}

interface PreparedUtterance {
  spoken: string;
  rate: number;
}

/** Minimal voice shape so unit tests can pass plain objects. */
export interface SpeechVoiceLike {
  name: string;
  lang: string;
  default?: boolean;
  localService?: boolean;
}

export function normalizeLangTag(lang: string): string {
  return lang.trim().replace(/_/g, '-').toLowerCase();
}

/**
 * Prepare isolated spelling/vocab words for TTS.
 * All-caps tokens are often spelled letter-by-letter; a trailing period
 * keeps the utterance declarative instead of questioning.
 */
export function prepareSpokenText(text: string, lang: string): string {
  let spoken = text.trim().replace(/\s+/g, ' ');
  if (!spoken) return spoken;

  if (normalizeLangTag(lang).startsWith('de')) {
    const letters = spoken.replace(/[^A-Za-zÄÖÜäöüß]/g, '');
    if (
      letters.length > 1 &&
      letters === letters.toLocaleUpperCase('de-DE') &&
      letters !== letters.toLocaleLowerCase('de-DE')
    ) {
      spoken = spoken.charAt(0).toLocaleUpperCase('de-DE') + spoken.slice(1).toLocaleLowerCase('de-DE');
    }
  }

  if (!/[.!?…]$/.test(spoken)) {
    spoken += '.';
  }
  return spoken;
}

/**
 * Isolated short words such as „hebt“ are easy to miss.
 * A German carrier phrase gives the TTS engine sentence prosody
 * without revealing the spelling letter by letter.
 */
export function prepareSpellingPrompt(text: string): { carrier: string; word: string } {
  const word = prepareSpokenText(text, 'de-DE');
  if (!word) return { carrier: '', word: '' };
  const bare = word.replace(/[.!?…]$/, '');
  return {
    carrier: `Schreibe das Wort: ${bare}.`,
    word,
  };
}

export function scoreVoiceForLang(voice: SpeechVoiceLike, wantedLang: string): number {
  const wanted = normalizeLangTag(wantedLang);
  const actual = normalizeLangTag(voice.lang);
  const wantedPrefix = wanted.split('-')[0];
  const actualPrefix = actual.split('-')[0];

  if (!wantedPrefix || actualPrefix !== wantedPrefix) {
    return Number.NEGATIVE_INFINITY;
  }

  let score = 0;
  if (actual === wanted) {
    score += 100;
  } else if (wanted === 'de-de' && actual === 'de-at') {
    score += 70;
  } else if (wanted === 'de-de' && actual === 'de-ch') {
    score += 60;
  } else if (actual.startsWith(`${wantedPrefix}-`)) {
    score += 50;
  } else {
    score += 40;
  }

  const name = voice.name.toLowerCase();
  if (/(natural|neural|premium|enhanced|online)/.test(name)) score += 25;
  if (name.includes('google')) score += 18;
  if (/(katja|hedda|conrad|stefan|anna|helena|petra|marlene|vicki|amala)/.test(name)) {
    score += 12;
  }
  if (/(espeak|compact|robot|novelty|whisper)/.test(name)) score -= 50;
  if (voice.default) score += 2;

  return score;
}

export function pickBestVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  wantedLang: string
): T | null {
  let best: T | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (const voice of voices) {
    const score = scoreVoiceForLang(voice, wantedLang);
    if (score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }

  return bestScore === Number.NEGATIVE_INFINITY ? null : best;
}

@Injectable({ providedIn: 'root' })
export class SpeechService {
  private voices: SpeechSynthesisVoice[] = [];
  private voicesReady: Promise<SpeechSynthesisVoice[]> | null = null;
  private speakGeneration = 0;
  private pendingTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.preload();
  }

  preload(): void {
    void this.ensureVoices();
  }

  cancel(): void {
    this.speakGeneration++;
    this.clearPendingTimer();
    if (typeof speechSynthesis === 'undefined') return;
    speechSynthesis.cancel();
  }

  speak(text: string, lang: string, options: SpeakOptions = {}): void {
    const spoken = prepareSpokenText(text, lang);
    if (!spoken) return;
    this.speakPrepared([{ spoken, rate: options.rate ?? DEFAULT_RATE }], lang);
  }

  /** Dictation prompt: carrier sentence, then the isolated word more slowly. */
  speakSpellingWord(text: string): void {
    const prompt = prepareSpellingPrompt(text);
    if (!prompt.word) return;
    this.speakPrepared(
      [
        { spoken: prompt.carrier, rate: DEFAULT_RATE },
        { spoken: prompt.word, rate: SPELLING_WORD_RATE },
      ],
      'de-DE'
    );
  }

  private speakPrepared(parts: PreparedUtterance[], lang: string): void {
    if (typeof speechSynthesis === 'undefined') return;
    if (parts.length === 0) return;

    this.cancel();
    const generation = this.speakGeneration;

    const start = (voices: SpeechSynthesisVoice[]): void => {
      if (generation !== this.speakGeneration) return;
      this.speakPart(parts, 0, lang, voices, generation);
    };

    const current = this.readVoices();
    if (current.length > 0) {
      start(current);
      return;
    }

    void this.ensureVoices().then(start);
  }

  private speakPart(
    parts: PreparedUtterance[],
    index: number,
    lang: string,
    voices: SpeechSynthesisVoice[],
    generation: number
  ): void {
    const part = parts[index];
    if (!part) return;

    const utterance = this.createUtterance(part.spoken, lang, part.rate, voices);
    const speakNext = (): void => {
      if (generation !== this.speakGeneration) return;
      if (index + 1 >= parts.length) return;
      this.pendingTimer = setTimeout(() => {
        this.pendingTimer = null;
        if (generation !== this.speakGeneration) return;
        this.speakPart(parts, index + 1, lang, voices, generation);
      }, SEQUENCE_GAP_MS);
    };
    utterance.onend = speakNext;
    utterance.onerror = speakNext;

    // Chromium can drop an utterance that is queued in the same turn as cancel().
    this.pendingTimer = setTimeout(() => {
      this.pendingTimer = null;
      if (generation !== this.speakGeneration) return;
      if (speechSynthesis.paused) {
        speechSynthesis.resume();
      }
      speechSynthesis.speak(utterance);
    }, 0);
  }

  private createUtterance(
    spoken: string,
    lang: string,
    rate: number,
    voices: SpeechSynthesisVoice[]
  ): SpeechSynthesisUtterance {
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voice = pickBestVoice(voices, lang);
    if (voice) {
      try {
        utterance.voice = voice;
        if (voice.lang) {
          utterance.lang = voice.lang;
        }
      } catch {
        // Some engines reject stale voice objects; lang still requests German.
      }
    }

    return utterance;
  }

  private readVoices(): SpeechSynthesisVoice[] {
    if (typeof speechSynthesis === 'undefined') return [];
    const list = speechSynthesis.getVoices();
    if (list.length > 0) {
      this.voices = list;
    }
    return this.voices;
  }

  private ensureVoices(): Promise<SpeechSynthesisVoice[]> {
    const current = this.readVoices();
    if (current.length > 0) {
      return Promise.resolve(current);
    }
    if (this.voicesReady) {
      return this.voicesReady;
    }
    if (typeof speechSynthesis === 'undefined') {
      return Promise.resolve([]);
    }

    this.voicesReady = new Promise((resolve) => {
      let settled = false;
      const finish = (): void => {
        if (settled) return;
        settled = true;
        speechSynthesis.removeEventListener('voiceschanged', onVoices);
        resolve(this.readVoices());
      };
      const onVoices = (): void => {
        if (speechSynthesis.getVoices().length > 0) {
          finish();
        }
      };

      speechSynthesis.addEventListener('voiceschanged', onVoices);
      setTimeout(finish, VOICES_TIMEOUT_MS);
    });

    return this.voicesReady;
  }

  private clearPendingTimer(): void {
    if (this.pendingTimer !== null) {
      clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
  }
}
