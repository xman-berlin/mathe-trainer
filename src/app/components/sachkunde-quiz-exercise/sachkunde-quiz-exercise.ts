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
  SachkundeQuizService,
  type SachkundeQuestion,
  type SachkundeQuizMode,
} from '../../services/sachkunde-quiz.service';
import { PendingSachkundeQuizService } from '../../services/pending-sachkunde-quiz.service';
import { ExerciseStateService } from '../../services/exercise-state.service';
import { StatsService } from '../../services/stats.service';
import { ExerciseStatusCardComponent } from '../shared/exercise-status-card/exercise-status-card.component';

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
  private pending = inject(PendingSachkundeQuizService);
  protected statsService = inject(StatsService);
  protected exerciseState = inject(ExerciseStateService);

  readonly mode = signal<SachkundeQuizMode>('districts');

  readonly question = signal<SachkundeQuestion | null>(null);
  readonly selectedOption = signal<number | null>(null);
  readonly feedback = signal<'correct' | 'incorrect' | null>(null);
  readonly disabled = signal(false);
  private lastItemKey: string | undefined;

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

  readonly title = computed(() => {
    switch (this.mode()) {
      case 'states':
        return '🇦🇹 Bundesländer';
      case 'bitcoin':
        return '₿ Bitcoin';
      default:
        return '🗺️ Wiener Gemeindebezirke';
    }
  });

  ngOnInit(): void {
    const mode = this.route.snapshot.data['mode'] as SachkundeQuizMode | undefined;
    this.mode.set(mode === 'states' || mode === 'bitcoin' ? mode : 'districts');
    this.refreshStats();
    this.statsInterval = setInterval(() => this.refreshStats(), 1000);

    const stored = this.pending.load(this.mode());
    if (stored?.question) {
      this.lastItemKey = stored.question.itemKey;
      this.question.set(stored.question);
      return;
    }
    if (stored?.excludeKey) {
      this.lastItemKey = stored.excludeKey;
    }
    this.nextQuestion();
  }

  ngOnDestroy(): void {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
    }
    this.exerciseState.reset();
  }

  selectAnswer(index: number): void {
    if (this.disabled()) return;
    const current = this.question();
    if (!current) return;

    this.selectedOption.set(index);
    this.disabled.set(true);

    const isCorrect = index === current.correctIndex;
    this.feedback.set(isCorrect ? 'correct' : 'incorrect');
    this.statsService.recordResult(isCorrect, current.statsType);
    this.pending.markAnswered(this.mode(), current.itemKey);
    this.lastItemKey = current.itemKey;

    this.exerciseState.handleResult(isCorrect, () => this.nextQuestion(), 1000, 2000);
  }

  private nextQuestion(): void {
    const next = this.generateNextQuestion();
    this.lastItemKey = next.itemKey;
    this.question.set(next);
    this.selectedOption.set(null);
    this.feedback.set(null);
    this.disabled.set(false);
    this.pending.saveQuestion(this.mode(), next);
  }

  private generateNextQuestion(): SachkundeQuestion {
    if (this.mode() === 'bitcoin') {
      return this.quiz.generateBitcoinQuestion(this.lastItemKey);
    }
    if (this.mode() === 'states') {
      return this.quiz.generateStateQuestion(undefined, this.lastItemKey);
    }
    return this.quiz.generateDistrictQuestion(
      undefined,
      this.lastItemKey !== undefined ? Number(this.lastItemKey) : undefined
    );
  }

  private refreshStats(): void {
    const keys =
      this.mode() === 'bitcoin'
        ? ['sachkunde-bitcoin']
        : this.mode() === 'districts'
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
}
