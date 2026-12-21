import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  SACHKUNDE_DEFAULT_ROUND_SIZE,
  SACHKUNDE_ROUND_SIZE_CHOICES,
} from '../../models/sachkunde.data';
import {
  SachkundeQuizService,
  type DistrictDirection,
  type SachkundeQuestion,
  type SachkundeQuizMode,
  type StateDirection,
} from '../../services/sachkunde-quiz.service';
import { ExerciseStateService } from '../../services/exercise-state.service';
import { StatsService } from '../../services/stats.service';
import { ExerciseStatusCardComponent } from '../shared/exercise-status-card/exercise-status-card.component';

const ROUND_SIZE_KEY = 'schlaufuchs-sachkunde-round-size';
const DISTRICT_DIRECTION_KEY = 'schlaufuchs-sachkunde-bezirke-direction';
const STATE_DIRECTION_KEY = 'schlaufuchs-sachkunde-bundeslaender-direction';

@Component({
  selector: 'app-sachkunde-quiz-exercise',
  standalone: true,
  imports: [RouterLink, ExerciseStatusCardComponent],
  templateUrl: './sachkunde-quiz-exercise.html',
  styleUrl: './sachkunde-quiz-exercise.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ExerciseStateService],
})
export class SachkundeQuizExerciseComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private quiz = inject(SachkundeQuizService);
  protected statsService = inject(StatsService);
  protected exerciseState = inject(ExerciseStateService);

  readonly mode = signal<SachkundeQuizMode>('districts');
  readonly districtDirection = signal<DistrictDirection>('number-to-name');
  readonly stateDirection = signal<StateDirection>('state-to-capital');
  readonly roundSize = signal(SACHKUNDE_DEFAULT_ROUND_SIZE);
  readonly roundChoices = SACHKUNDE_ROUND_SIZE_CHOICES;

  readonly question = signal<SachkundeQuestion | null>(null);
  readonly selectedOption = signal<number | null>(null);
  readonly feedback = signal<'correct' | 'incorrect' | null>(null);
  readonly disabled = signal(false);
  readonly roundComplete = signal(false);
  readonly answeredInRound = signal(0);
  readonly correctInRound = signal(0);

  readonly streak = this.exerciseState.streak;
  readonly bestStreak = this.exerciseState.bestStreak;
  readonly showMilestone = this.exerciseState.showMilestone;
  readonly milestoneValue = this.exerciseState.milestoneValue;
  readonly confettiPieces = this.exerciseState.confettiPieces;
  readonly confettiX = this.exerciseState.confettiX;
  readonly noDifficulty = signal(null);

  readonly typeCorrectCount = signal(0);
  readonly typeIncorrectCount = signal(0);
  private statsInterval: ReturnType<typeof setInterval> | undefined;

  readonly title = computed(() =>
    this.mode() === 'districts' ? '🗺️ Wiener Gemeindebezirke' : '🇦🇹 Bundesländer'
  );

  readonly progressLabel = computed(
    () => `Aufgabe ${Math.min(this.answeredInRound() + (this.roundComplete() ? 0 : 1), this.roundSize())} / ${this.roundSize()}`
  );

  ngOnInit(): void {
    const mode = this.route.snapshot.data['mode'] as SachkundeQuizMode | undefined;
    this.mode.set(mode === 'states' ? 'states' : 'districts');
    this.roundSize.set(this.readRoundSize());
    this.districtDirection.set(this.readDistrictDirection());
    this.stateDirection.set(this.readStateDirection());
    this.refreshStats();
    this.statsInterval = setInterval(() => this.refreshStats(), 1000);
    this.startRound();
  }

  ngOnDestroy(): void {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
    }
    this.exerciseState.reset();
  }

  setDistrictDirection(direction: DistrictDirection): void {
    if (this.districtDirection() === direction) return;
    this.districtDirection.set(direction);
    this.persist(DISTRICT_DIRECTION_KEY, direction);
    this.startRound();
  }

  setStateDirection(direction: StateDirection): void {
    if (this.stateDirection() === direction) return;
    this.stateDirection.set(direction);
    this.persist(STATE_DIRECTION_KEY, direction);
    this.startRound();
  }

  setRoundSize(size: number): void {
    if (!SACHKUNDE_ROUND_SIZE_CHOICES.includes(size as (typeof SACHKUNDE_ROUND_SIZE_CHOICES)[number])) {
      return;
    }
    if (this.roundSize() === size) return;
    this.roundSize.set(size);
    this.persist(ROUND_SIZE_KEY, String(size));
    this.startRound();
  }

  startRound(): void {
    this.answeredInRound.set(0);
    this.correctInRound.set(0);
    this.roundComplete.set(false);
    this.nextQuestion();
  }

  selectAnswer(index: number): void {
    if (this.disabled() || this.roundComplete()) return;
    const current = this.question();
    if (!current) return;

    this.selectedOption.set(index);
    this.disabled.set(true);

    const isCorrect = index === current.correctIndex;
    this.feedback.set(isCorrect ? 'correct' : 'incorrect');
    this.statsService.recordResult(isCorrect, this.statsType());
    this.answeredInRound.update((n) => n + 1);
    if (isCorrect) {
      this.correctInRound.update((n) => n + 1);
    }

    this.exerciseState.handleResult(isCorrect, () => this.advance(), 1000, 2000);
  }

  private advance(): void {
    if (this.answeredInRound() >= this.roundSize()) {
      this.roundComplete.set(true);
      this.question.set(null);
      this.feedback.set(null);
      this.selectedOption.set(null);
      this.disabled.set(false);
      return;
    }
    this.nextQuestion();
  }

  private nextQuestion(): void {
    const next =
      this.mode() === 'districts'
        ? this.quiz.generateDistrictQuestion(this.districtDirection())
        : this.quiz.generateStateQuestion(this.stateDirection());
    this.question.set(next);
    this.selectedOption.set(null);
    this.feedback.set(null);
    this.disabled.set(false);
  }

  private statsType(): string {
    if (this.mode() === 'districts') {
      return this.districtDirection() === 'number-to-name'
        ? 'sachkunde-bezirke-name'
        : 'sachkunde-bezirke-nummer';
    }
    return this.stateDirection() === 'state-to-capital'
      ? 'sachkunde-bundesland-hauptstadt'
      : 'sachkunde-hauptstadt-bundesland';
  }

  private refreshStats(): void {
    const keys =
      this.mode() === 'districts'
        ? ['sachkunde-bezirke-name', 'sachkunde-bezirke-nummer']
        : ['sachkunde-bundesland-hauptstadt', 'sachkunde-hauptstadt-bundesland'];
    const byType = this.statsService.statsByType();
    let correct = 0;
    let incorrect = 0;
    for (const key of keys) {
      correct += byType[key]?.correct ?? 0;
      incorrect += byType[key]?.incorrect ?? 0;
    }
    this.typeCorrectCount.set(correct);
    this.typeIncorrectCount.set(incorrect);
  }

  private readRoundSize(): number {
    try {
      const raw = localStorage.getItem(ROUND_SIZE_KEY);
      const parsed = raw ? parseInt(raw, 10) : SACHKUNDE_DEFAULT_ROUND_SIZE;
      if (SACHKUNDE_ROUND_SIZE_CHOICES.includes(parsed as (typeof SACHKUNDE_ROUND_SIZE_CHOICES)[number])) {
        return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return SACHKUNDE_DEFAULT_ROUND_SIZE;
  }

  private readDistrictDirection(): DistrictDirection {
    try {
      const raw = localStorage.getItem(DISTRICT_DIRECTION_KEY);
      if (raw === 'name-to-number' || raw === 'number-to-name') return raw;
    } catch {
      // ignore
    }
    return 'number-to-name';
  }

  private readStateDirection(): StateDirection {
    try {
      const raw = localStorage.getItem(STATE_DIRECTION_KEY);
      if (raw === 'capital-to-state' || raw === 'state-to-capital') return raw;
    } catch {
      // ignore
    }
    return 'state-to-capital';
  }

  private persist(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }
}
