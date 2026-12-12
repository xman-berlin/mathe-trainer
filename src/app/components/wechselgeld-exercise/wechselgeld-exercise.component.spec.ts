import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WechselgeldExerciseComponent } from './wechselgeld-exercise.component';
import { WechselgeldGeneratorService } from '../../services/wechselgeld-generator.service';
import { PendingWechselgeldService } from '../../services/pending-wechselgeld.service';
import { StatsService } from '../../services/stats.service';
import { DifficultyService } from '../../services/difficulty.service';
import { SupabaseService } from '../../services/supabase.service';

describe('WechselgeldExerciseComponent', () => {
  let component: WechselgeldExerciseComponent;
  let fixture: ComponentFixture<WechselgeldExerciseComponent>;
  let difficulty: DifficultyService;
  let recordResult: jasmine.Spy;
  let updateBestStreak: jasmine.Spy;

  const seeded = {
    propertyName: 'Neuer Platz',
    icon: '⛲',
    kind: 'street' as const,
    colorGroup: 'red' as const,
    city: 'Klagenfurt',
    price: 220,
    payment: 500,
    change: 280,
    storyText:
      'Die Straße „Neuer Platz“ (Klagenfurt) kostet 220€. Du gibst 500€. Wie viel Wechselgeld bekommst du?',
    playerLevel: 3,
  };

  beforeEach(() => {
    localStorage.removeItem('schlaufuchs-pending-wechselgeld');

    const mockSupabase = jasmine.createSpyObj('SupabaseService', [
      'getDifficultyLevels',
      'updateDifficultyLevels',
    ]);
    mockSupabase.getDifficultyLevels.and.resolveTo(null);
    mockSupabase.updateDifficultyLevels.and.resolveTo();

    recordResult = jasmine.createSpy('recordResult');
    updateBestStreak = jasmine.createSpy('updateBestStreak');

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        WechselgeldGeneratorService,
        PendingWechselgeldService,
        DifficultyService,
        { provide: SupabaseService, useValue: mockSupabase },
        {
          provide: StatsService,
          useValue: {
            statsByType: signal({}).asReadonly(),
            recordResult,
            getBestStreak: jasmine.createSpy('getBestStreak').and.returnValue(0),
            updateBestStreak,
          },
        },
      ],
    });

    difficulty = TestBed.inject(DifficultyService);
    fixture = TestBed.createComponent(WechselgeldExerciseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and show a problem with deed and bill cards', () => {
    expect(component).toBeTruthy();
    expect(component.currentProblem()).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.deed-card')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.bill-card')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.story-text')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-exercise-status-card')).toBeTruthy();
  });

  it('should grade a correct answer and record stats', () => {
    component.currentProblem.set(seeded);
    component.userAnswer.set('280');
    component.feedback.set('idle');
    component.submitAnswer();

    expect(component.feedback()).toBe('correct');
    expect(recordResult).toHaveBeenCalledWith(true, 'wechselgeld');
    expect(updateBestStreak).toHaveBeenCalled();
  });

  it('should grade an incorrect answer and show the solution', () => {
    component.currentProblem.set(seeded);
    component.userAnswer.set('100');
    component.feedback.set('idle');
    component.submitAnswer();

    expect(component.feedback()).toBe('incorrect');
    expect(component.showCorrectAnswer()).toBeTrue();
    expect(recordResult).toHaveBeenCalledWith(false, 'wechselgeld');
  });

  it('should restore a pending problem', () => {
    const pending = TestBed.inject(PendingWechselgeldService);
    pending.save(seeded);

    const restoredFixture = TestBed.createComponent(WechselgeldExerciseComponent);
    const restored = restoredFixture.componentInstance;
    restoredFixture.detectChanges();

    expect(restored.currentProblem()?.propertyName).toBe('Neuer Platz');
    expect(restored.correctAnswer()).toBe(280);
    expect(difficulty.getLevel('wechselgeld')).toBeGreaterThanOrEqual(3);
  });

  it('should disable keypad while feedback is shown', () => {
    component.feedback.set('idle');
    expect(component.keypadDisabled()).toBeFalse();
    component.feedback.set('correct');
    expect(component.keypadDisabled()).toBeTrue();
  });
});
