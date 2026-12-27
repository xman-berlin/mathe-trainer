import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SachkundeCategoryOverviewComponent } from './sachkunde-category-overview';
import { StatsService } from '../../services/stats.service';

describe('SachkundeCategoryOverviewComponent', () => {
  let component: SachkundeCategoryOverviewComponent;
  let fixture: ComponentFixture<SachkundeCategoryOverviewComponent>;

  const goalsByExercise = signal<Record<string, number>>({
    'sachkunde-bezirke': 10,
    'sachkunde-bundeslaender': 10,
    'deutsch-wochentage': 5,
    'deutsch-monate': 5,
    'deutsch-alphabet': 5,
    'sachkunde-bitcoin': 5,
  });

  const mockStatsService = {
    statsByType: signal<Record<string, { correct: number; incorrect: number }>>({}).asReadonly(),
    goalsByExerciseMap: goalsByExercise.asReadonly(),
    sachkundeCorrectCount: signal(0).asReadonly(),
    sachkundeIncorrectCount: signal(0).asReadonly(),
    sachkundeGoalProgressPercent: signal(0).asReadonly(),
    isSachkundeGoalReached: signal(false).asReadonly(),
    categoryCorrectSum: jasmine.createSpy('categoryCorrectSum').and.returnValue(0),
    categoryGoalSum: jasmine.createSpy('categoryGoalSum').and.returnValue(40),
    correctFor: jasmine.createSpy('correctFor').and.returnValue(0),
    goalFor: jasmine
      .createSpy('goalFor')
      .and.callFake((id: string) => goalsByExercise()[id] ?? 5),
    isExerciseGoalReached: jasmine.createSpy('isExerciseGoalReached').and.returnValue(false),
    setGoalsForCategory: jasmine.createSpy('setGoalsForCategory'),
  };

  beforeEach(() => {
    goalsByExercise.set({
      'sachkunde-bezirke': 10,
      'sachkunde-bundeslaender': 10,
      'deutsch-wochentage': 5,
      'deutsch-monate': 5,
      'deutsch-alphabet': 5,
      'sachkunde-bitcoin': 5,
    });
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: StatsService, useValue: mockStatsService },
      ],
    });

    fixture = TestBed.createComponent(SachkundeCategoryOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should list six sachkunde goal tiles', () => {
    expect(component.goalTiles.length).toBe(6);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Wiener Bezirke');
    expect(el.textContent).toContain('Bundesländer');
    expect(el.textContent).toContain('Wochentage');
    expect(el.textContent).toContain('Monate');
    expect(el.textContent).toContain('Alphabet');
    expect(el.textContent).toContain('Bitcoin');
  });

  it('should save goals for sachkunde', () => {
    component.editGoal();
    component.updateDraft('sachkunde-bezirke', 12);
    component.saveGoal();
    expect(mockStatsService.setGoalsForCategory).toHaveBeenCalled();
    expect(component.showGoalEditor()).toBeFalse();
  });

  it('should sort tiles by current daily goal and put skipped tiles last', () => {
    goalsByExercise.set({
      'sachkunde-bezirke': 0,
      'sachkunde-bundeslaender': 8,
      'deutsch-wochentage': 3,
      'deutsch-monate': 8,
      'deutsch-alphabet': 0,
      'sachkunde-bitcoin': 4,
    });
    fixture.detectChanges();

    expect(component.sortedGoalTiles().map((tile) => tile.id)).toEqual([
      'sachkunde-bundeslaender',
      'deutsch-monate',
      'sachkunde-bitcoin',
      'deutsch-wochentage',
      'sachkunde-bezirke',
      'deutsch-alphabet',
    ]);

    const titles = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.action-card h3')
    ).map((el) => el.textContent?.trim());
    expect(titles).toEqual([
      'Bundesländer',
      'Monate',
      'Bitcoin',
      'Wochentage',
      'Wiener Bezirke',
      'Alphabet',
    ]);
  });
});
