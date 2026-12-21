import { Injectable } from '@angular/core';
import {
  AUSTRIAN_STATES,
  SACHKUNDE_OPTION_COUNT,
  VIENNA_DISTRICTS,
  type AustrianState,
  type ViennaDistrict,
} from '../models/sachkunde.data';

export type DistrictDirection = 'number-to-name' | 'name-to-number';
export type StateDirection = 'state-to-capital' | 'capital-to-state';
export type SachkundeQuizMode = 'districts' | 'states';

export interface SachkundeQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  correctAnswer: string;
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

@Injectable({ providedIn: 'root' })
export class SachkundeQuizService {
  getDistricts(): readonly ViennaDistrict[] {
    return VIENNA_DISTRICTS;
  }

  getStates(): readonly AustrianState[] {
    return AUSTRIAN_STATES;
  }

  generateDistrictQuestion(
    direction: DistrictDirection,
    random: () => number = Math.random
  ): SachkundeQuestion {
    const district = pickItem(VIENNA_DISTRICTS, random);
    if (direction === 'number-to-name') {
      const names = VIENNA_DISTRICTS.map((d) => d.name);
      const { options, correctIndex } = buildChoiceOptions(district.name, names, SACHKUNDE_OPTION_COUNT, random);
      return {
        prompt: `Wie heißt der ${district.number}. Wiener Gemeindebezirk?`,
        options,
        correctIndex,
        correctAnswer: district.name,
      };
    }

    const numbers = VIENNA_DISTRICTS.map((d) => String(d.number));
    const correct = String(district.number);
    const { options, correctIndex } = buildChoiceOptions(correct, numbers, SACHKUNDE_OPTION_COUNT, random);
    return {
      prompt: `Welche Nummer hat der Bezirk ${district.name}?`,
      options,
      correctIndex,
      correctAnswer: correct,
    };
  }

  generateStateQuestion(
    direction: StateDirection,
    random: () => number = Math.random
  ): SachkundeQuestion {
    const entry = pickItem(AUSTRIAN_STATES, random);
    if (direction === 'state-to-capital') {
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
    };
  }
}
