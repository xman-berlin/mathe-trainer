import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { CategoryOverviewComponent } from './category-overview';
import { StatsService } from '../../services/stats.service';

describe('CategoryOverviewComponent', () => {
  let component: CategoryOverviewComponent;
  let fixture: ComponentFixture<CategoryOverviewComponent>;

  const goalsByExercise = signal<Record<string, number>>({
    'math-uebung': 15,
    'math-sachaufgaben': 5,
    'math-zahlenreihen': 5,
    'math-wechselgeld': 5,
    'clock-uebung': 10,
    'clock-zeiger': 5,
    'clock-zeitspannen': 5,
  });

  const mockStatsService = {
    statsByType: signal<Record<string, { correct: number; incorrect: number }>>({}).asReadonly(),
    goalsByExerciseMap: goalsByExercise.asReadonly(),
    currentGoal: signal(20).asReadonly(),
    currentClockGoal: signal(20).asReadonly(),
    categoryCorrectSum: jasmine.createSpy('categoryCorrectSum').and.returnValue(0),
    categoryGoalSum: jasmine.createSpy('categoryGoalSum').and.returnValue(20),
    correctFor: jasmine.createSpy('correctFor').and.returnValue(0),
    goalFor: jasmine.createSpy('goalFor').and.callFake((id: string) => {
      return goalsByExercise()[id] ?? 5;
    }),
    isExerciseGoalReached: jasmine.createSpy('isExerciseGoalReached').and.returnValue(false),
    isCategoryGoalReached: jasmine.createSpy('isCategoryGoalReached').and.returnValue(false),
    setGoalsForCategory: jasmine.createSpy('setGoalsForCategory'),
  };

  beforeEach(() => {
    goalsByExercise.set({
      'math-uebung': 15,
      'math-sachaufgaben': 5,
      'math-zahlenreihen': 5,
      'math-wechselgeld': 5,
      'clock-uebung': 10,
      'clock-zeiger': 5,
      'clock-zeitspannen': 5,
    });
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: StatsService, useValue: mockStatsService },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ category: 'math' }),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(CategoryOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should compute category title', () => {
    expect(component.categoryTitle()).toBe('📐 Mathe');
  });

  it('should compute category description', () => {
    expect(component.categoryDescription()).toContain('Addition');
  });

  it('should compute base path', () => {
    expect(component.basePath()).toBe('/mathe');
  });

  it('should compute category counts', () => {
    expect(component.categoryCorrectCount()).toBe(0);
    expect(component.categoryIncorrectCount()).toBe(0);
    expect(component.categoryTotalCount()).toBe(0);
  });

  it('should toggle goal editor', () => {
    expect(component.showGoalEditor()).toBeFalse();
    component.editGoal();
    expect(component.showGoalEditor()).toBeTrue();
    component.cancelGoalEdit();
    expect(component.showGoalEditor()).toBeFalse();
  });

  it('should compute goal progress percent', () => {
    expect(component.categoryGoalProgressPercent()).toBe(0);
  });

  it('should compute goal reached', () => {
    expect(component.categoryIsGoalReached()).toBeFalse();
  });

  it('should sort math tiles by current daily goal and put skipped tiles last', () => {
    goalsByExercise.set({
      'math-uebung': 0,
      'math-sachaufgaben': 4,
      'math-zahlenreihen': 9,
      'math-wechselgeld': 0,
    });
    fixture.detectChanges();

    expect(component.sortedGoalTiles().map((tile) => tile.id)).toEqual([
      'math-zahlenreihen',
      'math-sachaufgaben',
      'math-uebung',
      'math-wechselgeld',
    ]);
  });

  it('should not render a Zahlenraum control on the Mathe overview', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.range-label')).toBeNull();
    expect(el.textContent).not.toContain('Zahlenraum');
  });
});
