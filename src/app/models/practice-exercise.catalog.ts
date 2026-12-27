/**
 * Shared catalog of practice exercise tiles that have configurable daily goals.
 * Hangman / games / Zeitrennen / Verwalten are intentionally omitted.
 */

export type PracticeCategory = 'math' | 'clock' | 'deutsch' | 'englisch' | 'sachkunde';

export interface PracticeExerciseTile {
  id: string;
  category: PracticeCategory;
  title: string;
  route: string;
  defaultDailyGoal: number;
  /** Exact statsByType keys that count toward this tile's daily progress */
  statsKeys: readonly string[];
}

export const PRACTICE_EXERCISE_CATALOG: readonly PracticeExerciseTile[] = [
  {
    id: 'math-uebung',
    category: 'math',
    title: 'Übung',
    route: '/mathe/uebung',
    defaultDailyGoal: 15,
    statsKeys: ['addition', 'subtraction', 'multiplication', 'division'],
  },
  {
    id: 'math-sachaufgaben',
    category: 'math',
    title: 'Sachaufgaben',
    route: '/mathe/sachaufgaben',
    defaultDailyGoal: 5,
    statsKeys: ['word-problems'],
  },
  {
    id: 'math-zahlenreihen',
    category: 'math',
    title: 'Zahlenreihen',
    route: '/mathe/zahlenreihen',
    defaultDailyGoal: 5,
    statsKeys: ['number-sequences'],
  },
  {
    id: 'math-wechselgeld',
    category: 'math',
    title: 'Wechselgeld',
    route: '/mathe/wechselgeld',
    defaultDailyGoal: 5,
    statsKeys: ['wechselgeld'],
  },
  {
    id: 'clock-uebung',
    category: 'clock',
    title: 'Übung',
    route: '/uhrzeit/uebung',
    defaultDailyGoal: 10,
    statsKeys: ['clock-full', 'clock-half', 'clock-quarter', 'clock-fiveMin'],
  },
  {
    id: 'clock-zeiger',
    category: 'clock',
    title: 'Zeiger setzen',
    route: '/uhrzeit/zeiger-setzen',
    defaultDailyGoal: 5,
    statsKeys: [
      'clock-setClock-full',
      'clock-setClock-half',
      'clock-setClock-quarter',
      'clock-setClock-fiveMin',
      'clock-setClock-fiveMinAfter',
      'clock-setClock-fiveMinBefore',
      'clock-setClock-fiveMinHalf',
    ],
  },
  {
    id: 'clock-zeitspannen',
    category: 'clock',
    title: 'Zeitpunkte & Zeitspannen',
    route: '/uhrzeit/zeitpunkte-zeitspannen',
    defaultDailyGoal: 5,
    statsKeys: ['clock-zeitspanne', 'clock-verspaetung'],
  },
  {
    id: 'deutsch-rechtschreibung',
    category: 'deutsch',
    title: 'Rechtschreibung',
    route: '/deutsch/rechtschreibung',
    defaultDailyGoal: 10,
    statsKeys: ['deutsch-rechtschreibung'],
  },
  {
    id: 'sachkunde-bezirke',
    category: 'sachkunde',
    title: 'Wiener Bezirke',
    route: '/sachkunde/wiener-bezirke',
    defaultDailyGoal: 10,
    statsKeys: ['sachkunde-bezirke-name', 'sachkunde-bezirke-nummer'],
  },
  {
    id: 'sachkunde-bundeslaender',
    category: 'sachkunde',
    title: 'Bundesländer',
    route: '/sachkunde/bundeslaender',
    defaultDailyGoal: 10,
    statsKeys: ['sachkunde-bundesland-hauptstadt', 'sachkunde-hauptstadt-bundesland'],
  },
  {
    id: 'deutsch-wochentage',
    category: 'sachkunde',
    title: 'Wochentage',
    route: '/sachkunde/wochentage',
    defaultDailyGoal: 5,
    statsKeys: ['deutsch-wochentage'],
  },
  {
    id: 'deutsch-monate',
    category: 'sachkunde',
    title: 'Monate',
    route: '/sachkunde/monate',
    defaultDailyGoal: 5,
    statsKeys: ['deutsch-monate'],
  },
  {
    id: 'deutsch-alphabet',
    category: 'sachkunde',
    title: 'Alphabet',
    route: '/sachkunde/alphabet',
    defaultDailyGoal: 5,
    statsKeys: ['deutsch-alphabet'],
  },
  {
    id: 'sachkunde-bitcoin',
    category: 'sachkunde',
    title: 'Bitcoin',
    route: '/sachkunde/bitcoin',
    defaultDailyGoal: 5,
    statsKeys: ['sachkunde-bitcoin'],
  },
  {
    id: 'englisch-uebersetzung',
    category: 'englisch',
    title: 'Übersetzung',
    route: '/englisch/uebung',
    defaultDailyGoal: 20,
    statsKeys: ['englisch-uebersetzung'],
  },
] as const;

export function catalogDefaults(): Record<string, number> {
  const defaults: Record<string, number> = {};
  for (const tile of PRACTICE_EXERCISE_CATALOG) {
    defaults[tile.id] = tile.defaultDailyGoal;
  }
  return defaults;
}

export function tilesForCategory(category: PracticeCategory): PracticeExerciseTile[] {
  return PRACTICE_EXERCISE_CATALOG.filter((t) => t.category === category);
}

/**
 * Sort tiles by current daily goal: higher counts first, skipped tiles (goal 0)
 * last. Equal goals keep catalog order so the list stays stable.
 */
export function sortTilesByDailyGoal<T extends { id: string }>(
  tiles: readonly T[],
  goalFor: (id: string) => number
): T[] {
  return tiles
    .map((tile, index) => ({ tile, index, goal: goalFor(tile.id) }))
    .sort((a, b) => {
      const aSkipped = a.goal <= 0;
      const bSkipped = b.goal <= 0;
      if (aSkipped !== bSkipped) return aSkipped ? 1 : -1;
      if (a.goal !== b.goal) return b.goal - a.goal;
      return a.index - b.index;
    })
    .map((entry) => entry.tile);
}

/** Clamp per-exercise daily goal. 0 = no target for that tile today. */
export function clampDailyGoal(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function mergeGoalsWithDefaults(
  stored: Record<string, number> | null | undefined
): Record<string, number> {
  const merged = catalogDefaults();
  if (!stored) return merged;
  for (const tile of PRACTICE_EXERCISE_CATALOG) {
    const raw = stored[tile.id];
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      merged[tile.id] = clampDailyGoal(raw);
    }
  }
  return merged;
}

export function sumGoalsForCategory(
  goals: Record<string, number>,
  category: PracticeCategory
): number {
  return tilesForCategory(category).reduce((sum, tile) => sum + (goals[tile.id] ?? tile.defaultDailyGoal), 0);
}

export function correctCountForTile(
  byType: Record<string, { correct?: number; incorrect?: number }>,
  tile: PracticeExerciseTile
): number {
  return tile.statsKeys.reduce((sum, key) => sum + (byType[key]?.correct ?? 0), 0);
}

export function correctCountForCategory(
  byType: Record<string, { correct?: number; incorrect?: number }>,
  category: PracticeCategory
): number {
  return tilesForCategory(category).reduce((sum, tile) => sum + correctCountForTile(byType, tile), 0);
}

/**
 * Progress toward category roll-up: per-tile correct capped at that tile's goal
 * so extra Übung answers don't fill Sachaufgaben.
 */
export function cappedCorrectCountForCategory(
  byType: Record<string, { correct?: number; incorrect?: number }>,
  goals: Record<string, number>,
  category: PracticeCategory
): number {
  return tilesForCategory(category).reduce((sum, tile) => {
    const goal = goals[tile.id] ?? tile.defaultDailyGoal;
    return sum + Math.min(correctCountForTile(byType, tile), goal);
  }, 0);
}

/**
 * Category daily goal is reached when every tile with a positive goal is met.
 * Goal 0 means the tile is skipped (always “done”). If every tile is 0, the
 * category is not considered reached (nothing to achieve → no bonus).
 */
export function allTileGoalsReached(
  byType: Record<string, { correct?: number; incorrect?: number }>,
  goals: Record<string, number>,
  category: PracticeCategory
): boolean {
  const tiles = tilesForCategory(category);
  const active = tiles.filter((tile) => (goals[tile.id] ?? tile.defaultDailyGoal) > 0);
  if (active.length === 0) return false;
  return active.every((tile) => {
    const goal = goals[tile.id] ?? tile.defaultDailyGoal;
    return correctCountForTile(byType, tile) >= goal;
  });
}

export function findTileById(id: string): PracticeExerciseTile | undefined {
  return PRACTICE_EXERCISE_CATALOG.find((t) => t.id === id);
}
