import {
  PRACTICE_EXERCISE_CATALOG,
  allTileGoalsReached,
  catalogDefaults,
  cappedCorrectCountForCategory,
  clampDailyGoal,
  correctCountForCategory,
  mergeGoalsWithDefaults,
  sumGoalsForCategory,
  sortTilesByDailyGoal,
  tilesForCategory,
} from './practice-exercise.catalog';

describe('practice-exercise.catalog', () => {
  it('should expose expected defaults', () => {
    const defaults = catalogDefaults();
    expect(defaults['math-uebung']).toBe(15);
    expect(defaults['math-sachaufgaben']).toBe(5);
    expect(defaults['math-zahlenreihen']).toBe(5);
    expect(defaults['math-wechselgeld']).toBe(5);
    expect(defaults['clock-uebung']).toBe(10);
    expect(defaults['clock-zeiger']).toBe(5);
    expect(defaults['clock-zeitspannen']).toBe(5);
    expect(defaults['deutsch-rechtschreibung']).toBe(10);
    expect(defaults['sachkunde-bezirke']).toBe(10);
    expect(defaults['sachkunde-bundeslaender']).toBe(10);
    expect(defaults['deutsch-wochentage']).toBe(5);
    expect(defaults['deutsch-monate']).toBe(5);
    expect(defaults['deutsch-alphabet']).toBe(5);
    expect(defaults['sachkunde-bitcoin']).toBe(5);
    expect(defaults['englisch-uebersetzung']).toBe(20);
  });

  it('should not include hangman', () => {
    expect(PRACTICE_EXERCISE_CATALOG.some((t) => t.id.includes('hangman'))).toBeFalse();
  });

  it('should clamp goals (0 allowed to skip a tile)', () => {
    expect(clampDailyGoal(0)).toBe(0);
    expect(clampDailyGoal(-3)).toBe(0);
    expect(clampDailyGoal(200)).toBe(100);
    expect(clampDailyGoal(12.6)).toBe(13);
  });

  it('should treat goal 0 as skipped and all-zero category as not reached', () => {
    const goals = {
      ...catalogDefaults(),
      'math-uebung': 0,
      'math-sachaufgaben': 0,
      'math-zahlenreihen': 5,
      'math-wechselgeld': 0,
    };
    expect(
      allTileGoalsReached({ 'number-sequences': { correct: 5 } }, goals, 'math')
    ).toBeTrue();
    expect(
      allTileGoalsReached(
        {},
        {
          'math-uebung': 0,
          'math-sachaufgaben': 0,
          'math-zahlenreihen': 0,
          'math-wechselgeld': 0,
        },
        'math'
      )
    ).toBeFalse();
  });

  it('should merge stored goals with defaults', () => {
    const merged = mergeGoalsWithDefaults({ 'math-uebung': 8 });
    expect(merged['math-uebung']).toBe(8);
    expect(merged['math-sachaufgaben']).toBe(5);
  });

  it('should sum goals and correct counts per category', () => {
    const goals = catalogDefaults();
    expect(sumGoalsForCategory(goals, 'math')).toBe(30);
    expect(sumGoalsForCategory(goals, 'deutsch')).toBe(10);
    expect(sumGoalsForCategory(goals, 'sachkunde')).toBe(40);
    expect(tilesForCategory('deutsch').length).toBe(1);
    expect(tilesForCategory('sachkunde').length).toBe(6);
    expect(tilesForCategory('sachkunde').map((t) => t.route)).toEqual([
      '/sachkunde/wiener-bezirke',
      '/sachkunde/bundeslaender',
      '/sachkunde/wochentage',
      '/sachkunde/monate',
      '/sachkunde/alphabet',
      '/sachkunde/bitcoin',
    ]);

    const byType = {
      addition: { correct: 3 },
      'word-problems': { correct: 2 },
      'deutsch-hangman': { correct: 9 },
      'deutsch-rechtschreibung': { correct: 4 },
      'deutsch-wochentage': { correct: 2 },
      'sachkunde-bezirke-name': { correct: 3 },
    };
    expect(correctCountForCategory(byType, 'math')).toBe(5);
    expect(correctCountForCategory(byType, 'deutsch')).toBe(4);
    expect(correctCountForCategory(byType, 'sachkunde')).toBe(5);
  });

  it('should sort tiles by daily goal and put skipped tiles last', () => {
    const tiles = tilesForCategory('sachkunde');
    const goals: Record<string, number> = {
      'sachkunde-bezirke': 5,
      'sachkunde-bundeslaender': 0,
      'deutsch-wochentage': 12,
      'deutsch-monate': 5,
      'deutsch-alphabet': 0,
      'sachkunde-bitcoin': 0,
    };
    expect(sortTilesByDailyGoal(tiles, (id) => goals[id] ?? 0).map((t) => t.id)).toEqual([
      'deutsch-wochentage',
      'sachkunde-bezirke',
      'deutsch-monate',
      'sachkunde-bundeslaender',
      'deutsch-alphabet',
      'sachkunde-bitcoin',
    ]);
  });

  it('should cap overflow and require all tiles for category goal', () => {
    const goals = catalogDefaults();
    const byType = {
      addition: { correct: 20 },
      'word-problems': { correct: 0 },
      'number-sequences': { correct: 0 },
      wechselgeld: { correct: 0 },
    };
    expect(cappedCorrectCountForCategory(byType, goals, 'math')).toBe(15);
    expect(allTileGoalsReached(byType, goals, 'math')).toBeFalse();

    const done = {
      addition: { correct: 15 },
      'word-problems': { correct: 5 },
      'number-sequences': { correct: 5 },
      wechselgeld: { correct: 5 },
    };
    expect(cappedCorrectCountForCategory(done, goals, 'math')).toBe(30);
    expect(allTileGoalsReached(done, goals, 'math')).toBeTrue();
  });
});
