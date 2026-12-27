import { Injectable } from '@angular/core';
import {
  AUSTRIAN_STATES,
  BITCOIN_QUESTIONS,
  SACHKUNDE_OPTION_COUNT,
  VIENNA_DISTRICTS,
  type AustrianState,
  type BitcoinQuestionDef,
  type ViennaDistrict,
} from '../models/sachkunde.data';

export type DistrictDirection = 'number-to-name' | 'name-to-number';
export type StateDirection = 'state-to-capital' | 'capital-to-state';
export type SachkundeQuizMode = 'districts' | 'states' | 'bitcoin';

export interface SachkundeQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  correctAnswer: string;
  itemKey: string;
  statsType: string;
  hint?: string;
}

export function shuffleArray<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Correct answer plus `count - 1` distinct distractors, then shuffled. */
export function buildChoiceOptions(
  correct: string,
  pool: readonly string[],
  count = SACHKUNDE_OPTION_COUNT,
  random: () => number = Math.random
): { options: string[]; correctIndex: number } {
  const uniquePool = [...new Set(pool.filter((value) => value !== correct))];
  if (uniquePool.length < count - 1) {
    throw new Error(`Need at least ${count - 1} distractors, got ${uniquePool.length}`);
  }
  const distractors = shuffleArray(uniquePool, random).slice(0, count - 1);
  const options = shuffleArray([correct, ...distractors], random);
  return { options, correctIndex: options.indexOf(correct) };
}

function pickItem<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function pickExcluding<T>(
  items: readonly T[],
  isExcluded: (item: T) => boolean,
  random: () => number
): T {
  const pool = items.filter((item) => !isExcluded(item));
  return pickItem(pool.length > 0 ? pool : items, random);
}

@Injectable({ providedIn: 'root' })
export class SachkundeQuizService {
  getDistricts(): readonly ViennaDistrict[] {
    return VIENNA_DISTRICTS;
  }

  getStates(): readonly AustrianState[] {
    return AUSTRIAN_STATES;
  }

  getBitcoinQuestions(): readonly BitcoinQuestionDef[] {
    return BITCOIN_QUESTIONS;
  }

  generateDistrictQuestion(
    direction?: DistrictDirection,
    excludeNumber?: number,
    random: () => number = Math.random
  ): SachkundeQuestion {
    const resolvedDirection =
      direction ?? (random() < 0.5 ? 'number-to-name' : 'name-to-number');
    const district = pickExcluding(
      VIENNA_DISTRICTS,
      (item) => excludeNumber !== undefined && item.number === excludeNumber,
      random
    );

    if (resolvedDirection === 'number-to-name') {
      const names = VIENNA_DISTRICTS.map((d) => d.name);
      const { options, correctIndex } = buildChoiceOptions(
        district.name,
        names,
        SACHKUNDE_OPTION_COUNT,
        random
      );
      return {
        prompt: `Wie heißt der ${district.number}. Wiener Gemeindebezirk?`,
        options,
        correctIndex,
        correctAnswer: district.name,
        itemKey: String(district.number),
        statsType: 'sachkunde-bezirke-name',
      };
    }

    const numbers = VIENNA_DISTRICTS.map((d) => String(d.number));
    const correct = String(district.number);
    const { options, correctIndex } = buildChoiceOptions(
      correct,
      numbers,
      SACHKUNDE_OPTION_COUNT,
      random
    );
    return {
      prompt: `Welche Nummer hat der Bezirk ${district.name}?`,
      options,
      correctIndex,
      correctAnswer: correct,
      itemKey: String(district.number),
      statsType: 'sachkunde-bezirke-nummer',
    };
  }

  generateStateQuestion(
    direction?: StateDirection,
    excludeState?: string,
    random: () => number = Math.random
  ): SachkundeQuestion {
    const resolvedDirection =
      direction ?? (random() < 0.5 ? 'state-to-capital' : 'capital-to-state');
    const entry = pickExcluding(
      AUSTRIAN_STATES,
      (item) => excludeState !== undefined && item.state === excludeState,
      random
    );

    if (resolvedDirection === 'state-to-capital') {
      const capitals = AUSTRIAN_STATES.map((s) => s.capital);
      const { options, correctIndex } = buildChoiceOptions(
        entry.capital,
        capitals,
        SACHKUNDE_OPTION_COUNT,
        random
      );
      return {
        prompt: `Was ist die Landeshauptstadt von ${entry.state}?`,
        options,
        correctIndex,
        correctAnswer: entry.capital,
        itemKey: entry.state,
        statsType: 'sachkunde-bundesland-hauptstadt',
      };
    }

    const states = AUSTRIAN_STATES.map((s) => s.state);
    const { options, correctIndex } = buildChoiceOptions(
      entry.state,
      states,
      SACHKUNDE_OPTION_COUNT,
      random
    );
    return {
      prompt: `Zu welchem Bundesland gehört ${entry.capital}?`,
      options,
      correctIndex,
      correctAnswer: entry.state,
      itemKey: entry.state,
      statsType: 'sachkunde-hauptstadt-bundesland',
    };
  }

  generateBitcoinQuestion(
    excludeId?: string,
    random: () => number = Math.random
  ): SachkundeQuestion {
    const entry = pickExcluding(
      BITCOIN_QUESTIONS,
      (item) => excludeId !== undefined && item.id === excludeId,
      random
    );
    const { options, correctIndex } = buildChoiceOptions(
      entry.correct,
      entry.distractors,
      SACHKUNDE_OPTION_COUNT,
      random
    );
    return {
      prompt: entry.prompt,
      options,
      correctIndex,
      correctAnswer: entry.correct,
      itemKey: entry.id,
      statsType: 'sachkunde-bitcoin',
      ...(entry.hint ? { hint: entry.hint } : {}),
    };
  }
}
