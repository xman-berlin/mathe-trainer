import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SachkundeCategoryOverviewComponent } from './sachkunde-category-overview';
import { StatsService } from '../../services/stats.service';

describe('SachkundeCategoryOverviewComponent', () => {
  let component: SachkundeCategoryOverviewComponent;
  let fixture: ComponentFixture<SachkundeCategoryOverviewComponent>;

  const mockStatsService = {
    statsByType: signal<Record<string, { correct: number; incorrect: number }>>({}).asReadonly(),
    sachkundeCorrectCount: signal(0).asReadonly(),
    sachkundeIncorrectCount: signal(0).asReadonly(),
    sachkundeGoalProgressPercent: signal(0).asReadonly(),
    isSachkundeGoalReached: signal(false).asReadonly(),
    categoryCorrectSum: jasmine.createSpy('categoryCorrectSum').and.returnValue(0),
    categoryGoalSum: jasmine.createSpy('categoryGoalSum').and.returnValue(35),
    correctFor: jasmine.createSpy('correctFor').and.returnValue(0),
    goalFor: jasmine.createSpy('goalFor').and.returnValue(5),
    isExerciseGoalReached: jasmine.createSpy('isExerciseGoalReached').and.returnValue(false),
    setGoalsForCategory: jasmine.createSpy('setGoalsForCategory'),
  };

  beforeEach(() => {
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

  it('should list five sachkunde goal tiles', () => {
    expect(component.goalTiles.length).toBe(5);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Wiener Bezirke');
    expect(el.textContent).toContain('Bundesländer');
    expect(el.textContent).toContain('Wochentage');
    expect(el.textContent).toContain('Monate');
    expect(el.textContent).toContain('Alphabet');
  });

  it('should save goals for sachkunde', () => {
    component.editGoal();
    component.updateDraft('sachkunde-bezirke', 12);
    component.saveGoal();
    expect(mockStatsService.setGoalsForCategory).toHaveBeenCalled();
    expect(component.showGoalEditor()).toBeFalse();
  });
});
