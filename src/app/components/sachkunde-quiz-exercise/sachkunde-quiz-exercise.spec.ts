import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SachkundeQuizExerciseComponent } from './sachkunde-quiz-exercise';
import { SachkundeQuizService } from '../../services/sachkunde-quiz.service';
import { StatsService } from '../../services/stats.service';
import { ExerciseStateService } from '../../services/exercise-state.service';

describe('SachkundeQuizExerciseComponent', () => {
  let component: SachkundeQuizExerciseComponent;
  let fixture: ComponentFixture<SachkundeQuizExerciseComponent>;
  let mockQuiz: jasmine.SpyObj<SachkundeQuizService>;
  let mockStats: { recordResult: jasmine.Spy; statsByType: () => Record<string, unknown> };
  let mockExerciseState: jasmine.SpyObj<ExerciseStateService>;

  function createComponent(mode?: 'districts' | 'states'): void {
    fixture = TestBed.createComponent(SachkundeQuizExerciseComponent);
    component = fixture.componentInstance;
    if (mode) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (component as any).route.snapshot.data['mode'] = mode;
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    spyOn(localStorage, 'getItem').and.returnValue(null);
    spyOn(localStorage, 'setItem');

    mockStats = {
      recordResult: jasmine.createSpy('recordResult'),
      statsByType: signal({}).asReadonly(),
    };
    mockQuiz = jasmine.createSpyObj('SachkundeQuizService', [
      'generateDistrictQuestion',
      'generateStateQuestion',
    ]);
    mockQuiz.generateDistrictQuestion.and.returnValue({
      prompt: 'Wie heißt der 1. Wiener Gemeindebezirk?',
      options: ['Innere Stadt', 'Leopoldstadt', 'Wieden', 'Neubau', 'Favoriten'],
      correctIndex: 0,
      correctAnswer: 'Innere Stadt',
    });
    mockQuiz.generateStateQuestion.and.returnValue({
      prompt: 'Was ist die Landeshauptstadt von Tirol?',
      options: ['Innsbruck', 'Graz', 'Linz', 'Bregenz', 'Wien'],
      correctIndex: 0,
      correctAnswer: 'Innsbruck',
    });
    mockExerciseState = jasmine.createSpyObj(
      'ExerciseStateService',
      ['handleResult', 'reset', 'setMilestones'],
      {
        streak: signal(0),
        bestStreak: signal(0),
        showMilestone: signal(false),
        milestoneValue: signal(0),
        confettiPieces: [],
        confettiX: [],
      }
    );
    mockExerciseState.handleResult.and.callFake((_ok: boolean, advance: () => void) => advance());

    TestBed.configureTestingModule({
      imports: [SachkundeQuizExerciseComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: SachkundeQuizService, useValue: mockQuiz },
        { provide: StatsService, useValue: mockStats },
      ],
    }).overrideComponent(SachkundeQuizExerciseComponent, {
      set: {
        providers: [{ provide: ExerciseStateService, useValue: mockExerciseState }],
      },
    });
  });

  afterEach(() => {
    fixture?.destroy();
  });

  it('should default to districts and 10-question rounds', () => {
    createComponent();
    expect(component.mode()).toBe('districts');
    expect(component.roundSize()).toBe(10);
    expect(component.question()?.options.length).toBe(5);
    expect(mockQuiz.generateDistrictQuestion).toHaveBeenCalledWith('number-to-name');
  });

  it('should record district answers with the name stats key', () => {
    createComponent('districts');
    component.selectAnswer(0);
    expect(mockStats.recordResult).toHaveBeenCalledWith(true, 'sachkunde-bezirke-name');
  });

  it('should switch district direction and record number stats', () => {
    createComponent('districts');
    mockQuiz.generateDistrictQuestion.and.returnValue({
      prompt: 'Welche Nummer hat der Bezirk Liesing?',
      options: ['23', '21', '22', '10', '1'],
      correctIndex: 0,
      correctAnswer: '23',
    });
    component.setDistrictDirection('name-to-number');
    expect(mockQuiz.generateDistrictQuestion).toHaveBeenCalledWith('name-to-number');
    component.selectAnswer(0);
    expect(mockStats.recordResult).toHaveBeenCalledWith(true, 'sachkunde-bezirke-nummer');
  });

  it('should generate state questions in both directions', () => {
    createComponent('states');
    expect(component.mode()).toBe('states');
    expect(mockQuiz.generateStateQuestion).toHaveBeenCalledWith('state-to-capital');
    component.selectAnswer(0);
    expect(mockStats.recordResult).toHaveBeenCalledWith(true, 'sachkunde-bundesland-hauptstadt');

    mockQuiz.generateStateQuestion.and.returnValue({
      prompt: 'Zu welchem Bundesland gehört Graz?',
      options: ['Steiermark', 'Tirol', 'Wien', 'Kärnten', 'Salzburg'],
      correctIndex: 0,
      correctAnswer: 'Steiermark',
    });
    component.setStateDirection('capital-to-state');
    component.selectAnswer(0);
    expect(mockStats.recordResult).toHaveBeenCalledWith(true, 'sachkunde-hauptstadt-bundesland');
  });

  it('should finish the round after the configured number of answers', () => {
    createComponent('districts');
    component.setRoundSize(5);
    for (let i = 0; i < 5; i++) {
      component.selectAnswer(0);
    }
    expect(component.roundComplete()).toBeTrue();
    expect(component.correctInRound()).toBe(5);
  });
});
