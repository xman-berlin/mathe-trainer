import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SachkundeQuizExerciseComponent } from './sachkunde-quiz-exercise';
import { SachkundeQuizService, type SachkundeQuestion } from '../../services/sachkunde-quiz.service';
import { PendingSachkundeQuizService } from '../../services/pending-sachkunde-quiz.service';
import { StatsService } from '../../services/stats.service';
import { ExerciseStateService } from '../../services/exercise-state.service';

const DISTRICT_QUESTION: SachkundeQuestion = {
  prompt: 'Wie heißt der 1. Wiener Gemeindebezirk?',
  options: ['Innere Stadt', 'Leopoldstadt', 'Wieden', 'Neubau', 'Favoriten'],
  correctIndex: 0,
  correctAnswer: 'Innere Stadt',
  itemKey: '1',
  statsType: 'sachkunde-bezirke-name',
};

const NEXT_DISTRICT: SachkundeQuestion = {
  prompt: 'Welche Nummer hat der Bezirk Liesing?',
  options: ['23', '21', '22', '10', '1'],
  correctIndex: 0,
  correctAnswer: '23',
  itemKey: '23',
  statsType: 'sachkunde-bezirke-nummer',
};

const STATE_QUESTION: SachkundeQuestion = {
  prompt: 'Was ist die Landeshauptstadt von Tirol?',
  options: ['Innsbruck', 'Graz', 'Linz', 'Bregenz', 'Wien'],
  correctIndex: 0,
  correctAnswer: 'Innsbruck',
  itemKey: 'Tirol',
  statsType: 'sachkunde-bundesland-hauptstadt',
};

const BITCOIN_QUESTION: SachkundeQuestion = {
  prompt: 'Wie viele Bitcoins gibt es höchstens?',
  options: ['21 Millionen', '21 Tausend', '100 Millionen', '1 Million', '50 Millionen'],
  correctIndex: 0,
  correctAnswer: '21 Millionen',
  itemKey: 'max-supply',
  statsType: 'sachkunde-bitcoin',
};

describe('SachkundeQuizExerciseComponent', () => {
  let component: SachkundeQuizExerciseComponent;
  let fixture: ComponentFixture<SachkundeQuizExerciseComponent>;
  let mockQuiz: jasmine.SpyObj<SachkundeQuizService>;
  let mockPending: jasmine.SpyObj<PendingSachkundeQuizService>;
  let mockStats: { recordResult: jasmine.Spy; statsByType: () => Record<string, unknown> };
  let mockExerciseState: jasmine.SpyObj<ExerciseStateService>;

  function createComponent(mode?: 'districts' | 'states' | 'bitcoin'): void {
    fixture = TestBed.createComponent(SachkundeQuizExerciseComponent);
    component = fixture.componentInstance;
    if (mode) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (component as any).route.snapshot.data['mode'] = mode;
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    mockStats = {
      recordResult: jasmine.createSpy('recordResult'),
      statsByType: signal({}).asReadonly(),
    };
    mockQuiz = jasmine.createSpyObj('SachkundeQuizService', [
      'generateDistrictQuestion',
      'generateStateQuestion',
      'generateBitcoinQuestion',
    ]);
    mockQuiz.generateDistrictQuestion.and.returnValue(DISTRICT_QUESTION);
    mockQuiz.generateStateQuestion.and.returnValue(STATE_QUESTION);
    mockQuiz.generateBitcoinQuestion.and.returnValue(BITCOIN_QUESTION);
    mockPending = jasmine.createSpyObj('PendingSachkundeQuizService', [
      'load',
      'saveQuestion',
      'markAnswered',
      'clear',
    ]);
    mockPending.load.and.returnValue(null);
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
        { provide: PendingSachkundeQuizService, useValue: mockPending },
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

  it('should default to districts and generate mixed questions', () => {
    createComponent();
    expect(component.mode()).toBe('districts');
    expect(component.question()?.options.length).toBe(5);
    expect(mockQuiz.generateDistrictQuestion).toHaveBeenCalledWith(undefined, undefined);
    expect(mockPending.saveQuestion).toHaveBeenCalledWith('districts', DISTRICT_QUESTION);
  });

  it('should resume the stored district question instead of generating a new one', () => {
    mockPending.load.and.returnValue({ question: DISTRICT_QUESTION });
    createComponent('districts');
    expect(component.question()).toEqual(DISTRICT_QUESTION);
    expect(mockQuiz.generateDistrictQuestion).not.toHaveBeenCalled();
  });

  it('should record district answers and skip that district next', () => {
    createComponent('districts');
    mockQuiz.generateDistrictQuestion.and.returnValue(NEXT_DISTRICT);
    component.selectAnswer(0);
    expect(mockStats.recordResult).toHaveBeenCalledWith(true, 'sachkunde-bezirke-name');
    expect(mockPending.markAnswered).toHaveBeenCalledWith('districts', '1');
    expect(mockQuiz.generateDistrictQuestion).toHaveBeenCalledWith(undefined, 1);
    expect(mockPending.saveQuestion).toHaveBeenCalledWith('districts', NEXT_DISTRICT);
  });

  it('should mix state questions and skip the previous state', () => {
    createComponent('states');
    expect(component.mode()).toBe('states');
    expect(mockQuiz.generateStateQuestion).toHaveBeenCalledWith(undefined, undefined);
    expect(mockPending.saveQuestion).toHaveBeenCalledWith('states', STATE_QUESTION);

    const nextState: SachkundeQuestion = {
      prompt: 'Zu welchem Bundesland gehört Graz?',
      options: ['Steiermark', 'Tirol', 'Wien', 'Kärnten', 'Salzburg'],
      correctIndex: 0,
      correctAnswer: 'Steiermark',
      itemKey: 'Steiermark',
      statsType: 'sachkunde-hauptstadt-bundesland',
    };
    mockQuiz.generateStateQuestion.and.returnValue(nextState);
    component.selectAnswer(0);
    expect(mockStats.recordResult).toHaveBeenCalledWith(true, 'sachkunde-bundesland-hauptstadt');
    expect(mockQuiz.generateStateQuestion).toHaveBeenCalledWith(undefined, 'Tirol');
    expect(component.question()?.itemKey).toBe('Steiermark');
  });

  it('should honor an exclude key left by an answer during feedback', () => {
    mockPending.load.and.returnValue({ excludeKey: '18' });
    createComponent('districts');
    expect(mockQuiz.generateDistrictQuestion).toHaveBeenCalledWith(undefined, 18);
  });

  it('should generate Bitcoin questions and skip the previous one', () => {
    createComponent('bitcoin');
    expect(component.mode()).toBe('bitcoin');
    expect(component.title()).toBe('₿ Bitcoin');
    expect(mockQuiz.generateBitcoinQuestion).toHaveBeenCalledWith(undefined);
    expect(mockPending.saveQuestion).toHaveBeenCalledWith('bitcoin', BITCOIN_QUESTION);

    const nextBitcoin: SachkundeQuestion = {
      prompt: 'Wie heißt die kleinste Einheit von Bitcoin?',
      options: ['Satoshi', 'Cent', 'Euro', 'Groschen', 'Bitcoin'],
      correctIndex: 0,
      correctAnswer: 'Satoshi',
      itemKey: 'smallest-unit',
      statsType: 'sachkunde-bitcoin',
      hint: 'Satoshi ist die kleinste Bitcoin-Einheit. Satoshi Nakamoto ist der Name des Erfinders.',
    };
    mockQuiz.generateBitcoinQuestion.and.returnValue(nextBitcoin);
    component.selectAnswer(0);
    expect(mockStats.recordResult).toHaveBeenCalledWith(true, 'sachkunde-bitcoin');
    expect(mockPending.markAnswered).toHaveBeenCalledWith('bitcoin', 'max-supply');
    expect(mockQuiz.generateBitcoinQuestion).toHaveBeenCalledWith('max-supply');
    expect(component.question()?.itemKey).toBe('smallest-unit');
  });

  it('should resume the stored Bitcoin question instead of generating a new one', () => {
    mockPending.load.and.returnValue({ question: BITCOIN_QUESTION });
    createComponent('bitcoin');
    expect(component.question()).toEqual(BITCOIN_QUESTION);
    expect(mockQuiz.generateBitcoinQuestion).not.toHaveBeenCalled();
  });
});
