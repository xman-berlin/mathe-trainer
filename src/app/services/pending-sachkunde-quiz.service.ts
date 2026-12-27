import { Injectable } from '@angular/core';
import { AUSTRIAN_STATES, BITCOIN_QUESTIONS, VIENNA_DISTRICTS } from '../models/sachkunde.data';
import type { SachkundeQuestion, SachkundeQuizMode } from './sachkunde-quiz.service';

const STORAGE_KEYS: Record<SachkundeQuizMode, string> = {
  districts: 'schlaufuchs-pending-sachkunde-districts',
  states: 'schlaufuchs-pending-sachkunde-states',
  bitcoin: 'schlaufuchs-pending-sachkunde-bitcoin',
};

const DISTRICT_STATS = new Set(['sachkunde-bezirke-name', 'sachkunde-bezirke-nummer']);
const STATE_STATS = new Set([
  'sachkunde-bundesland-hauptstadt',
  'sachkunde-hauptstadt-bundesland',
]);
const BITCOIN_STATS = new Set(['sachkunde-bitcoin']);

export interface PendingSachkundeQuiz {
  question?: SachkundeQuestion;
  /** Last answered item, kept so a leave during feedback cannot reroll the same task. */
  excludeKey?: string;
}

/**
 * Persists the unsolved Sachkunde quiz task (Bezirke / Bundesländer) so leaving
 * and re-entering resumes the same question until it is answered.
 */
@Injectable({ providedIn: 'root' })
export class PendingSachkundeQuizService {
  load(mode: SachkundeQuizMode): PendingSachkundeQuiz | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS[mode]);
      if (!raw) return null;
      const data = JSON.parse(raw) as Partial<PendingSachkundeQuiz>;
      if (this.isQuestion(mode, data.question)) {
        return { question: data.question };
      }
      if (typeof data.excludeKey === 'string' && this.isItemKey(mode, data.excludeKey)) {
        return { excludeKey: data.excludeKey };
      }
      this.clear(mode);
      return null;
    } catch {
      this.clear(mode);
      return null;
    }
  }

  saveQuestion(mode: SachkundeQuizMode, question: SachkundeQuestion): void {
    if (!this.isQuestion(mode, question)) return;
    this.write(mode, { question });
  }

  markAnswered(mode: SachkundeQuizMode, itemKey: string): void {
    if (!this.isItemKey(mode, itemKey)) return;
    this.write(mode, { excludeKey: itemKey });
  }

  clear(mode: SachkundeQuizMode): void {
    try {
      localStorage.removeItem(STORAGE_KEYS[mode]);
    } catch {
      // ignore
    }
  }

  private write(mode: SachkundeQuizMode, value: PendingSachkundeQuiz): void {
    try {
      localStorage.setItem(STORAGE_KEYS[mode], JSON.stringify(value));
    } catch {
      // ignore quota / private mode
    }
  }

  private isItemKey(mode: SachkundeQuizMode, itemKey: string): boolean {
    if (mode === 'districts') {
      const number = Number(itemKey);
      return VIENNA_DISTRICTS.some((district) => district.number === number);
    }
    if (mode === 'bitcoin') {
      return BITCOIN_QUESTIONS.some((entry) => entry.id === itemKey);
    }
    return AUSTRIAN_STATES.some((entry) => entry.state === itemKey);
  }

  private isQuestion(
    mode: SachkundeQuizMode,
    question: Partial<SachkundeQuestion> | null | undefined
  ): question is SachkundeQuestion {
    if (!question) return false;
    if (typeof question.prompt !== 'string' || question.prompt.length === 0) return false;
    if (typeof question.correctAnswer !== 'string' || question.correctAnswer.length === 0) {
      return false;
    }
    if (typeof question.itemKey !== 'string' || !this.isItemKey(mode, question.itemKey)) return false;
    if (!Number.isInteger(question.correctIndex)) return false;
    if (!Array.isArray(question.options) || question.options.length !== 5) return false;
    if (new Set(question.options).size !== 5) return false;
    if (!question.options.every((option) => typeof option === 'string' && option.length > 0)) {
      return false;
    }
    const correctIndex = question.correctIndex as number;
    if (correctIndex < 0 || correctIndex > 4) return false;
    if (question.options[correctIndex] !== question.correctAnswer) return false;

    const allowed =
      mode === 'districts' ? DISTRICT_STATS : mode === 'bitcoin' ? BITCOIN_STATS : STATE_STATS;
    if (typeof question.statsType !== 'string' || !allowed.has(question.statsType)) return false;
    if (
      question.hint !== undefined &&
      (typeof question.hint !== 'string' || question.hint.length === 0)
    ) {
      return false;
    }

    if (mode === 'bitcoin') {
      const entry = BITCOIN_QUESTIONS.find((item) => item.id === question.itemKey);
      if (!entry) return false;
      if (question.prompt !== entry.prompt) return false;
      if (question.correctAnswer !== entry.correct) return false;
      if (entry.hint) {
        if (question.hint !== entry.hint) return false;
      } else if (question.hint !== undefined) {
        return false;
      }
      const pool = [entry.correct, ...entry.distractors];
      return question.options.every((option) => pool.includes(option));
    }

    if (mode === 'districts') {
      const district = VIENNA_DISTRICTS.find((entry) => String(entry.number) === question.itemKey);
      if (!district) return false;
      const expected =
        question.statsType === 'sachkunde-bezirke-name' ? district.name : String(district.number);
      if (question.correctAnswer !== expected) return false;
      const pool =
        question.statsType === 'sachkunde-bezirke-name'
          ? VIENNA_DISTRICTS.map((entry) => entry.name)
          : VIENNA_DISTRICTS.map((entry) => String(entry.number));
      return question.options.every((option) => pool.includes(option));
    }

    const entry = AUSTRIAN_STATES.find((state) => state.state === question.itemKey);
    if (!entry) return false;
    const expected =
      question.statsType === 'sachkunde-bundesland-hauptstadt' ? entry.capital : entry.state;
    if (question.correctAnswer !== expected) return false;
    const pool =
      question.statsType === 'sachkunde-bundesland-hauptstadt'
        ? AUSTRIAN_STATES.map((state) => state.capital)
        : AUSTRIAN_STATES.map((state) => state.state);
    return question.options.every((option) => pool.includes(option));
  }
}
