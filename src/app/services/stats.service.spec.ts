import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StatsService } from './stats.service';
import { SupabaseService } from './supabase.service';
import { AuthService } from './auth.service';
import { DailyStreakService } from './daily-streak.service';
import { CoinsService } from './coins.service';
import { BadgeService } from './badge.service';

describe('StatsService', () => {
  let service: StatsService;
  let mockSupabase: jasmine.SpyObj<SupabaseService>;
  let mockAuthService: { currentUser: ReturnType<typeof signal>; isAuthenticated: () => boolean };
  let mockStreakService: jasmine.SpyObj<DailyStreakService>;
  let mockCoinsService: jasmine.SpyObj<CoinsService>;
  let mockBadgeService: jasmine.SpyObj<BadgeService>;

  beforeEach(() => {
    mockSupabase = jasmine.createSpyObj('SupabaseService', [
      'getDailyStats',
      'upsertDailyStats',
      'getLifetimeStats',
      'upsertLifetimeStats',
      'getMastery',
      'getPersonalBests',
      'getDailyStreak',
    ]);

    const currentUserSignal = signal<{ id: string; username: string; avatar_style: string; created_at: string; last_active_at: string; math_daily_goal: number; clock_daily_goal: number; vocab_daily_goal: number } | null>(null);
    mockAuthService = {
      currentUser: currentUserSignal,
      isAuthenticated: () => currentUserSignal() !== null,
    };

    mockStreakService = jasmine.createSpyObj('DailyStreakService', ['recordPractice']);
    mockCoinsService = jasmine.createSpyObj('CoinsService', ['awardCoins']);
    mockBadgeService = jasmine.createSpyObj('BadgeService', ['checkAndAwardBadges']);

    // Mock localStorage
    spyOn(localStorage, 'getItem').and.returnValue(null);
    spyOn(localStorage, 'setItem');
    spyOn(localStorage, 'removeItem');

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        StatsService,
        { provide: SupabaseService, useValue: mockSupabase },
        { provide: AuthService, useValue: mockAuthService },
        { provide: DailyStreakService, useValue: mockStreakService },
        { provide: CoinsService, useValue: mockCoinsService },
        { provide: BadgeService, useValue: mockBadgeService },
      ],
    });

    service = TestBed.inject(StatsService);
  });

  // ─── recordResult ───────────────────────────────────────────

  describe('recordResult', () => {
    it('should track correct answers by type', () => {
      service.recordResult(true, 'addition');
      expect(service.statsByType()['addition']).toEqual({ correct: 1, incorrect: 0 });
    });

    it('should track incorrect answers by type', () => {
      service.recordResult(false, 'subtraction');
      expect(service.statsByType()['subtraction']).toEqual({ correct: 0, incorrect: 1 });
    });

    it('should accumulate correct answers', () => {
      service.recordResult(true, 'addition');
      service.recordResult(true, 'addition');
      service.recordResult(true, 'addition');
      expect(service.statsByType()['addition'].correct).toBe(3);
    });

    it('should accumulate incorrect answers', () => {
      service.recordResult(false, 'multiplication');
      service.recordResult(false, 'multiplication');
      expect(service.statsByType()['multiplication'].incorrect).toBe(2);
    });

    it('should track multiple exercise types independently', () => {
      service.recordResult(true, 'addition');
      service.recordResult(false, 'division');
      expect(service.statsByType()['addition'].correct).toBe(1);
      expect(service.statsByType()['division'].incorrect).toBe(1);
    });

    it('should update lifetime stats on correct answer', () => {
      service.recordResult(true, 'addition');
      service.recordResult(true, 'addition');
      expect(service.lifetimeStatsByType()['addition']).toBe(2);
    });

    it('should not update lifetime stats on incorrect answer', () => {
      service.recordResult(false, 'addition');
      expect(service.lifetimeStatsByType()['addition']).toBeUndefined();
    });

    it('should default exercise type to addition', () => {
      service.recordResult(true);
      expect(service.statsByType()['addition']).toBeDefined();
    });

    it('should call streak service on correct answer', () => {
      mockAuthService.currentUser.set({ id: 'user-1', username: 'test', avatar_style: 'a', created_at: '', last_active_at: '', math_daily_goal: 20, clock_daily_goal: 20, vocab_daily_goal: 20 });
      mockStreakService.recordPractice.and.resolveTo();
      service.recordResult(true, 'addition');
      expect(mockStreakService.recordPractice).toHaveBeenCalledWith('user-1');
    });
  });

  // ─── Math Stats ─────────────────────────────────────────────

  describe('math stats', () => {
    it('should compute mathCorrectCount from all math types', () => {
      service.recordResult(true, 'addition');
      service.recordResult(true, 'subtraction');
      service.recordResult(true, 'multiplication');
      service.recordResult(true, 'division');
      service.recordResult(true, 'word-problems');
      expect(service.mathCorrectCount()).toBe(5);
    });

    it('should compute mathIncorrectCount from all math types', () => {
      service.recordResult(false, 'addition');
      service.recordResult(false, 'addition');
      service.recordResult(false, 'subtraction');
      service.recordResult(false, 'multiplication');
      expect(service.mathIncorrectCount()).toBe(4);
    });

    it('should aggregate mixed correct and incorrect', () => {
      service.recordResult(true, 'addition');
      service.recordResult(false, 'addition');
      service.recordResult(true, 'subtraction');
      service.recordResult(false, 'subtraction');
      service.recordResult(false, 'subtraction');
      expect(service.mathCorrectCount()).toBe(2);
      expect(service.mathIncorrectCount()).toBe(3);
    });

    it('should not count non-math types in mathCorrectCount', () => {
      service.recordResult(true, 'clock-full');
      expect(service.mathCorrectCount()).toBe(0);
    });

    it('should compute goalProgressPercent with per-tile cap', () => {
      for (let i = 0; i < 10; i++) {
        service.recordResult(true, 'addition');
      }
      // 10 toward math-uebung (15) + 0 sach + 0 zahlenreihen + 0 wechselgeld → 10/30 ≈ 33%
      expect(service.goalProgressPercent()).toBe(33);
    });

    it('should not let Übung overflow fill Sachaufgaben progress', () => {
      for (let i = 0; i < 30; i++) {
        service.recordResult(true, 'addition');
      }
      // capped: 15/15 uebung + 0/5 sach + 0/5 zahlenreihen + 0/5 wechselgeld → 15/30 = 50%
      expect(service.categoryCorrectSum('math')).toBe(15);
      expect(service.goalProgressPercent()).toBe(50);
      expect(service.isGoalReached()).toBeFalse();
    });

    it('should detect when all tile goals are reached', () => {
      for (let i = 0; i < 15; i++) {
        service.recordResult(true, 'addition');
      }
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'word-problems');
      }
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'number-sequences');
      }
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'wechselgeld');
      }
      expect(service.isGoalReached()).toBeTrue();
    });

    it('should not detect goal reached when only one tile is done', () => {
      for (let i = 0; i < 20; i++) {
        service.recordResult(true, 'addition');
      }
      expect(service.isGoalReached()).toBeFalse();
    });
  });

  // ─── Clock Stats ────────────────────────────────────────────

  describe('clock stats', () => {
    it('should compute clockCorrectCount', () => {
      service.recordResult(true, 'clock-full');
      service.recordResult(true, 'clock-half');
      expect(service.clockCorrectCount()).toBe(2);
    });

    it('should compute clockIncorrectCount from all clock types', () => {
      service.recordResult(false, 'clock-full');
      service.recordResult(false, 'clock-half');
      service.recordResult(false, 'clock-quarter');
      expect(service.clockIncorrectCount()).toBe(3);
    });

    it('should aggregate mixed correct and incorrect for clock', () => {
      service.recordResult(true, 'clock-full');
      service.recordResult(false, 'clock-full');
      service.recordResult(true, 'clock-half');
      service.recordResult(false, 'clock-half');
      service.recordResult(false, 'clock-quarter');
      expect(service.clockCorrectCount()).toBe(2);
      expect(service.clockIncorrectCount()).toBe(3);
    });

    it('should detect clock goal reached only when all tiles are done', () => {
      for (let i = 0; i < 10; i++) {
        service.recordResult(true, 'clock-full');
      }
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'clock-setClock-full');
      }
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'clock-zeitspanne');
      }
      expect(service.isClockGoalReached()).toBeTrue();
    });

    it('should not reach clock goal with only Übung overflow', () => {
      for (let i = 0; i < 20; i++) {
        service.recordResult(true, 'clock-full');
      }
      expect(service.isClockGoalReached()).toBeFalse();
    });
  });

  // ─── Deutsch Stats ──────────────────────────────────────────

  describe('deutsch stats', () => {
    it('should aggregate all deutsch- types for correct count', () => {
      service.recordResult(true, 'deutsch-rechtschreibung');
      service.recordResult(true, 'deutsch-hangman');
      expect(service.deutschCorrectCount()).toBe(2);
    });

    it('should aggregate all deutsch- types for incorrect count', () => {
      service.recordResult(false, 'deutsch-rechtschreibung');
      service.recordResult(false, 'deutsch-rechtschreibung');
      service.recordResult(false, 'deutsch-hangman');
      expect(service.deutschIncorrectCount()).toBe(3);
    });

    it('should aggregate mixed correct and incorrect for deutsch', () => {
      service.recordResult(true, 'deutsch-rechtschreibung');
      service.recordResult(false, 'deutsch-rechtschreibung');
      service.recordResult(false, 'deutsch-rechtschreibung');
      service.recordResult(true, 'deutsch-hangman');
      service.recordResult(false, 'deutsch-hangman');
      expect(service.deutschCorrectCount()).toBe(2);
      expect(service.deutschIncorrectCount()).toBe(3);
    });

    it('should detect deutsch goal reached when rechtschreibung is done', () => {
      for (let i = 0; i < 9; i++) {
        service.recordResult(true, 'deutsch-rechtschreibung');
      }
      expect(service.isDeutschGoalReached()).toBeFalse();
      service.recordResult(true, 'deutsch-rechtschreibung');
      expect(service.isDeutschGoalReached()).toBeTrue();
    });

    it('should keep sequence stats on legacy keys but exclude them from deutsch totals', () => {
      service.recordResult(true, 'deutsch-wochentage');
      service.recordResult(false, 'deutsch-monate');
      expect(service.deutschCorrectCount()).toBe(0);
      expect(service.deutschIncorrectCount()).toBe(0);
      expect(service.sachkundeCorrectCount()).toBe(1);
      expect(service.sachkundeIncorrectCount()).toBe(1);
    });
  });

  describe('sachkunde stats', () => {
    it('should aggregate sachkunde quiz types and legacy sequence keys', () => {
      service.recordResult(true, 'sachkunde-bezirke-name');
      service.recordResult(true, 'sachkunde-bundesland-hauptstadt');
      service.recordResult(false, 'deutsch-alphabet');
      expect(service.sachkundeCorrectCount()).toBe(2);
      expect(service.sachkundeIncorrectCount()).toBe(1);
    });

    it('should detect sachkunde goal only when every tile is done', () => {
      for (let i = 0; i < 10; i++) {
        service.recordResult(true, 'sachkunde-bezirke-nummer');
      }
      for (let i = 0; i < 10; i++) {
        service.recordResult(true, 'sachkunde-hauptstadt-bundesland');
      }
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'deutsch-wochentage');
      }
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'deutsch-monate');
      }
      expect(service.isSachkundeGoalReached()).toBeFalse();
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'deutsch-alphabet');
      }
      expect(service.isSachkundeGoalReached()).toBeFalse();
      for (let i = 0; i < 5; i++) {
        service.recordResult(true, 'sachkunde-bitcoin');
      }
      expect(service.isSachkundeGoalReached()).toBeTrue();
    });
  });

  // ─── Daily Goal ─────────────────────────────────────────────

  describe('daily goals', () => {
    it('should use catalog defaults as category roll-up', () => {
      expect(service.currentGoal()).toBe(30); // 15 + 5 + 5 + 5
      expect(service.currentClockGoal()).toBe(20); // 10 + 5 + 5
      expect(service.currentDeutschGoal()).toBe(10);
      expect(service.currentSachkundeGoal()).toBe(40); // 10 + 10 + 5 + 5 + 5 + 5
      expect(service.currentEnglischGoal()).toBe(20);
    });

    it('should set per-exercise goals', () => {
      service.setExerciseGoal('math-uebung', 12);
      service.setExerciseGoal('math-sachaufgaben', 3);
      expect(service.goalFor('math-uebung')).toBe(12);
      expect(service.goalFor('math-sachaufgaben')).toBe(3);
      expect(service.currentGoal()).toBe(25); // 12 + 3 + default 5 zahlenreihen + 5 wechselgeld
    });

    it('should allow per-exercise goal of 0 to skip a tile', () => {
      service.setExerciseGoal('math-uebung', 0);
      expect(service.goalFor('math-uebung')).toBe(0);
      expect(service.currentGoal()).toBe(15); // 0 + 5 sach + 5 zahlenreihen + 5 wechselgeld
    });

    it('should clamp per-exercise goal max to 100', () => {
      service.setExerciseGoal('math-uebung', 200);
      expect(service.goalFor('math-uebung')).toBe(100);
    });

    it('should set category goals via legacy distribute API', () => {
      service.setDailyGoal(50);
      expect(service.currentGoal()).toBe(50);
    });

    it('should clamp legacy math goal to at least one per tile', () => {
      service.setDailyGoal(0);
      expect(service.currentGoal()).toBe(4); // uebung + sachaufgaben + zahlenreihen + wechselgeld
    });

    it('should clamp legacy math goal max to 100', () => {
      service.setDailyGoal(200);
      expect(service.currentGoal()).toBe(100);
    });

    it('should set clock daily goal via legacy API', () => {
      service.setClockDailyGoal(30);
      expect(service.currentClockGoal()).toBe(30);
    });

    it('should set deutsch daily goal via legacy API', () => {
      service.setDeutschDailyGoal(15);
      expect(service.currentDeutschGoal()).toBe(15);
    });

    it('should set sachkunde daily goal via legacy API', () => {
      service.setSachkundeDailyGoal(20);
      expect(service.currentSachkundeGoal()).toBe(20);
    });

    it('should set Englisch daily goal via legacy API', () => {
      service.setEnglischDailyGoal(12);
      expect(service.currentEnglischGoal()).toBe(12);
    });

    it('should exclude hangman from deutsch goal progress', () => {
      for (let i = 0; i < 25; i++) {
        service.recordResult(true, 'deutsch-hangman');
      }
      expect(service.categoryCorrectSum('deutsch')).toBe(0);
      expect(service.isDeutschGoalReached()).toBeFalse();
    });
  });

  // ─── Medal System ───────────────────────────────────────────

  describe('medal system', () => {
    it('should return none for 0 lifetime correct', () => {
      expect(service.getMedalLevel('addition')).toBe('none');
    });

    it('should return bronze at 100', () => {
      for (let i = 0; i < 100; i++) {
        service.recordResult(true, 'addition');
      }
      expect(service.getMedalLevel('addition')).toBe('bronze');
    });

    it('should return silver at 500', () => {
      for (let i = 0; i < 500; i++) {
        service.recordResult(true, 'addition');
      }
      expect(service.getMedalLevel('addition')).toBe('silver');
    });

    it('should return gold at 1000', () => {
      for (let i = 0; i < 1000; i++) {
        service.recordResult(true, 'addition');
      }
      expect(service.getMedalLevel('addition')).toBe('gold');
    });
  });

  // ─── Best Streaks ───────────────────────────────────────────

  describe('best streaks', () => {
    it('should return 0 for unset streak', () => {
      expect(service.getBestStreak('addition')).toBe(0);
    });

    it('should update best streak', () => {
      service.updateBestStreak('addition', 5);
      expect(service.getBestStreak('addition')).toBe(5);
    });

    it('should not lower best streak', () => {
      service.updateBestStreak('addition', 10);
      service.updateBestStreak('addition', 3);
      expect(service.getBestStreak('addition')).toBe(10);
    });
  });

  // ─── clearUserData ──────────────────────────────────────────

  describe('clearUserData', () => {
    it('should reset all state', () => {
      service.recordResult(true, 'addition');
      service.recordResult(true, 'addition');
      service.clearUserData();
      expect(Object.keys(service.statsByType()).length).toBe(0);
      expect(service.mathCorrectCount()).toBe(0);
      expect(service.currentGoal()).toBe(30);
    });

    it('should reset mathNumberRange to 100', () => {
      service.setMathNumberRange(500);
      service.clearUserData();
      expect(service.currentMathNumberRange()).toBe(100);
    });
  });

  // ─── mathNumberRange ────────────────────────────────────────

  describe('mathNumberRange', () => {
    it('should have default value of 100', () => {
      expect(service.currentMathNumberRange()).toBe(100);
    });

    it('setMathNumberRange should update the signal', () => {
      service.setMathNumberRange(200);
      expect(service.currentMathNumberRange()).toBe(200);
    });

    it('setMathNumberRange should clamp values below 100 to 100', () => {
      service.setMathNumberRange(50);
      expect(service.currentMathNumberRange()).toBe(100);
    });

    it('setMathNumberRange should clamp 0 to 100', () => {
      service.setMathNumberRange(0);
      expect(service.currentMathNumberRange()).toBe(100);
    });

    it('setMathNumberRange should write to localStorage', () => {
      service.setMathNumberRange(300);
      expect(localStorage.setItem).toHaveBeenCalledWith('schlaufuchs-number-range', '300');
    });

    it('setMathNumberRange should call syncGoalsToServer when authenticated', async () => {
      mockSupabase.updateUserGoals = jasmine.createSpy('updateUserGoals').and.resolveTo();
      mockAuthService.currentUser.set({
        id: 'user-1', username: 'test', avatar_style: 'a',
        created_at: '', last_active_at: '',
        math_daily_goal: 20, clock_daily_goal: 20, vocab_daily_goal: 20,
      });
      service.setMathNumberRange(250);
      await Promise.resolve(); // flush microtask
      expect(mockSupabase.updateUserGoals).toHaveBeenCalledWith(
        'user-1',
        jasmine.any(Number),
        jasmine.any(Number),
        jasmine.any(Number),
        250,
        jasmine.any(Number),
        jasmine.any(Object)
      );
    });

    it('load: should pick up valid value from localStorage', () => {
      // Reset the spy to return a value for the range key
      (localStorage.getItem as jasmine.Spy).and.callFake((key: string) => {
        if (key === 'schlaufuchs-number-range') return '400';
        return null;
      });
      // Re-create service so load() runs again with the new spy
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideZonelessChangeDetection(),
          StatsService,
          { provide: SupabaseService, useValue: mockSupabase },
          { provide: AuthService, useValue: mockAuthService },
          { provide: DailyStreakService, useValue: mockStreakService },
          { provide: CoinsService, useValue: mockCoinsService },
          { provide: BadgeService, useValue: mockBadgeService },
        ],
      });
      const freshService = TestBed.inject(StatsService);
      expect(freshService.currentMathNumberRange()).toBe(400);
    });

    it('load: should ignore non-numeric value in localStorage', () => {
      (localStorage.getItem as jasmine.Spy).and.callFake((key: string) => {
        if (key === 'schlaufuchs-number-range') return 'abc';
        return null;
      });
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideZonelessChangeDetection(),
          StatsService,
          { provide: SupabaseService, useValue: mockSupabase },
          { provide: AuthService, useValue: mockAuthService },
          { provide: DailyStreakService, useValue: mockStreakService },
          { provide: CoinsService, useValue: mockCoinsService },
          { provide: BadgeService, useValue: mockBadgeService },
        ],
      });
      const freshService = TestBed.inject(StatsService);
      expect(freshService.currentMathNumberRange()).toBe(100);
    });

    it('load: should ignore value below 100 in localStorage', () => {
      (localStorage.getItem as jasmine.Spy).and.callFake((key: string) => {
        if (key === 'schlaufuchs-number-range') return '50';
        return null;
      });
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideZonelessChangeDetection(),
          StatsService,
          { provide: SupabaseService, useValue: mockSupabase },
          { provide: AuthService, useValue: mockAuthService },
          { provide: DailyStreakService, useValue: mockStreakService },
          { provide: CoinsService, useValue: mockCoinsService },
          { provide: BadgeService, useValue: mockBadgeService },
        ],
      });
      const freshService = TestBed.inject(StatsService);
      expect(freshService.currentMathNumberRange()).toBe(100);
    });
  });

  // ─── loadFromServer merge ───────────────────────────────────

  describe('loadFromServer merge', () => {
    function today(): string {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    beforeEach(() => {
      mockAuthService.currentUser.set({
        id: 'user-1',
        username: 'test',
        avatar_style: 'a',
        created_at: '',
        last_active_at: '',
        math_daily_goal: 25,
        clock_daily_goal: 20,
        vocab_daily_goal: 20,
      });
      mockSupabase.upsertDailyStats.and.resolveTo(undefined as void);
      mockSupabase.upsertLifetimeStats.and.resolveTo(undefined as void);
    });

    it('should keep local progress when server is empty and sync it up', async () => {
      mockSupabase.getDailyStats.and.resolveTo({
        date: today(),
        stats_by_type: {},
        math_daily_goal: 25,
        clock_daily_goal: 20,
      });
      mockSupabase.getLifetimeStats.and.resolveTo({
        stats_by_type: {},
        best_streaks_by_type: {},
      });

      service.recordResult(true, 'number-sequences');
      service.recordResult(true, 'number-sequences');
      expect(service.statsByType()['number-sequences'].correct).toBe(2);

      await service.loadFromServer();

      expect(service.statsByType()['number-sequences'].correct).toBe(2);
      expect(service.lifetimeStatsByType()['number-sequences']).toBe(2);
      expect(mockSupabase.upsertDailyStats).toHaveBeenCalled();
      const upserted = mockSupabase.upsertDailyStats.calls.mostRecent().args[1];
      expect(upserted.stats_by_type['number-sequences'].correct).toBe(2);
    });

    it('should take max of local and server counters', async () => {
      mockSupabase.getDailyStats.and.resolveTo({
        date: today(),
        stats_by_type: {
          'number-sequences': { correct: 5, incorrect: 1 },
        },
        math_daily_goal: 25,
        clock_daily_goal: 20,
      });
      mockSupabase.getLifetimeStats.and.resolveTo({
        stats_by_type: { 'number-sequences': 9 },
        best_streaks_by_type: { 'number-sequences': 4 },
      });

      service.recordResult(true, 'number-sequences');
      service.recordResult(true, 'number-sequences');

      await service.loadFromServer();

      expect(service.statsByType()['number-sequences']).toEqual({
        correct: 5,
        incorrect: 1,
      });
      expect(service.lifetimeStatsByType()['number-sequences']).toBe(9);
      expect(service.getBestStreak('number-sequences')).toBe(4);
    });
  });
});
