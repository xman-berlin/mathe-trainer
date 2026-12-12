import {
  Component,
  signal,
  computed,
  inject,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  effect,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  WechselgeldGeneratorService,
  WechselgeldProblem,
} from '../../services/wechselgeld-generator.service';
import { PendingWechselgeldService } from '../../services/pending-wechselgeld.service';
import {
  DifficultyService,
  DIFFICULTY_STREAK_UP,
  DIFFICULTY_TIERS,
} from '../../services/difficulty.service';
import { StatsService } from '../../services/stats.service';
import { ExerciseStateService } from '../../services/exercise-state.service';
import { KeypadComponent } from '../shared/keypad/keypad.component';
import {
  ExerciseStatusCardComponent,
  ExerciseDifficultyView,
} from '../shared/exercise-status-card/exercise-status-card.component';

const DIFF_TYPE = 'wechselgeld' as const;
const STATS_KEY = 'wechselgeld';

@Component({
  standalone: true,
  selector: 'app-wechselgeld-exercise',
  imports: [RouterLink, KeypadComponent, ExerciseStatusCardComponent],
  templateUrl: './wechselgeld-exercise.component.html',
  styleUrl: './wechselgeld-exercise.component.scss',
  providers: [ExerciseStateService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WechselgeldExerciseComponent implements OnInit, OnDestroy {
  currentProblem = signal<WechselgeldProblem | null>(null);
  userAnswer = signal('');
  feedback = signal<'idle' | 'correct' | 'incorrect'>('idle');
  showCorrectAnswer = signal(false);

  private generator = inject(WechselgeldGeneratorService);
  private pendingProblem = inject(PendingWechselgeldService);
  private difficulty = inject(DifficultyService);
  private stats = inject(StatsService);
  private exerciseState = inject(ExerciseStateService);

  readonly streak = this.exerciseState.streak;
  readonly bestStreak = this.exerciseState.bestStreak;
  readonly showMilestone = this.exerciseState.showMilestone;
  readonly milestoneValue = this.exerciseState.milestoneValue;
  readonly confettiPieces = this.exerciseState.confettiPieces;
  get confettiX() {
    return this.exerciseState.confettiX;
  }

  readonly streakUpNeeded = DIFFICULTY_STREAK_UP;

  levelFlash = signal<'up' | 'down' | null>(null);
  levelUpInfo = signal<{
    fromEmoji: string;
    fromName: string;
    emoji: string;
    name: string;
    direction: 'up' | 'down';
  } | null>(null);
  private levelUpTimer: ReturnType<typeof setTimeout> | null = null;
  private flashTimer: ReturnType<typeof setTimeout> | null = null;

  readonly difficultyTier = computed(() => this.difficulty.getTier(DIFF_TYPE));
  readonly difficultyLevel = computed(() => this.difficulty.getLevel(DIFF_TYPE));
  readonly difficultyMax = computed(() => this.difficulty.getMaxLevel(DIFF_TYPE));
  readonly difficultyStreak = computed(() => this.difficulty.getState(DIFF_TYPE).streak);
  readonly nextDifficultyTier = computed(() => {
    const next = this.difficultyLevel() + 1;
    if (next > this.difficultyMax()) return null;
    return DIFFICULTY_TIERS[Math.min(next, DIFFICULTY_TIERS.length) - 1];
  });

  readonly statusDifficulty = computed((): ExerciseDifficultyView => {
    const tier = this.difficultyTier();
    const next = this.nextDifficultyTier();
    return {
      emoji: tier.emoji,
      name: tier.name,
      level: this.difficultyLevel(),
      maxLevel: this.difficultyMax(),
      streak: this.difficultyStreak(),
      streakUpNeeded: this.streakUpNeeded,
      nextEmoji: next?.emoji ?? null,
      nextName: next?.name ?? null,
      flash: this.levelFlash(),
    };
  });

  constructor() {
    this.exerciseState.setMilestones([5, 10, 20, 30, 40, 50, 75, 100]);

    effect(() => {
      const ev = this.difficulty.lastLevelUp();
      if (!ev || ev.type !== DIFF_TYPE) return;
      this.difficulty.clearLastLevelUp();
      const from = this.difficulty.getTierForLevel(ev.fromLevel);
      const to = this.difficulty.getTierForLevel(ev.level);
      this.showLevelNotification(from.emoji, from.name, to.emoji, to.name, 'up');
    });

    effect(() => {
      const ev = this.difficulty.lastLevelDown();
      if (!ev || ev.type !== DIFF_TYPE) return;
      this.difficulty.clearLastLevelDown();
      const from = this.difficulty.getTierForLevel(ev.fromLevel);
      const to = this.difficulty.getTierForLevel(ev.level);
      this.showLevelNotification(from.emoji, from.name, to.emoji, to.name, 'down');
    });

    if (!this.restorePendingProblem()) {
      this.generateProblem();
    }
  }

  ngOnInit(): void {
    this.exerciseState.bestStreak.set(this.stats.getBestStreak(STATS_KEY));
  }

  ngOnDestroy(): void {
    this.exerciseState.reset();
    if (this.levelUpTimer) clearTimeout(this.levelUpTimer);
    if (this.flashTimer) clearTimeout(this.flashTimer);
  }

  storyText = computed(() => this.currentProblem()?.storyText ?? '');
  storyIcon = computed(() => this.currentProblem()?.icon ?? '🎲');
  correctAnswer = computed(() => this.currentProblem()?.change ?? 0);
  keypadDisabled = computed(() => this.feedback() !== 'idle');

  kindLabel = computed(() => {
    switch (this.currentProblem()?.kind) {
      case 'station':
        return 'Bahnhof';
      case 'utility':
        return 'Werk';
      default:
        return 'Straße';
    }
  });

  correctCount = computed(() => this.stats.statsByType()[STATS_KEY]?.correct ?? 0);
  incorrectCount = computed(() => this.stats.statsByType()[STATS_KEY]?.incorrect ?? 0);

  generateProblem() {
    const level = this.difficulty.getLevel(DIFF_TYPE);
    const problem = this.generator.generate(level);
    this.currentProblem.set(problem);
    this.userAnswer.set('');
    this.feedback.set('idle');
    this.showCorrectAnswer.set(false);
    this.pendingProblem.save(problem);
  }

  private restorePendingProblem(): boolean {
    const pending = this.pendingProblem.load();
    if (!pending) return false;

    if (typeof pending.playerLevel === 'number') {
      this.difficulty.ensureAtLeast(DIFF_TYPE, pending.playerLevel);
    }

    this.currentProblem.set(pending);
    this.userAnswer.set('');
    this.feedback.set('idle');
    this.showCorrectAnswer.set(false);
    return true;
  }

  submitAnswer() {
    if (this.feedback() !== 'idle') return;
    const problem = this.currentProblem();
    if (!problem) return;

    const userInputValue = this.userAnswer();
    if (userInputValue === '') return;

    const parsed = Number(userInputValue);
    const isCorrect =
      Number.isFinite(parsed) && Number.isInteger(parsed) && parsed === this.correctAnswer();
    this.applyResult(isCorrect);
  }

  private applyResult(isCorrect: boolean) {
    this.feedback.set(isCorrect ? 'correct' : 'incorrect');
    if (!isCorrect) {
      this.showCorrectAnswer.set(true);
    }

    this.pendingProblem.clear();

    this.difficulty.recordResult(DIFF_TYPE, isCorrect);
    this.stats.recordResult(isCorrect, STATS_KEY);
    this.exerciseState.handleResult(isCorrect, () => this.generateProblem(), 800, 1200);

    const leveled =
      this.difficulty.lastLevelUp()?.type === DIFF_TYPE ||
      this.difficulty.lastLevelDown()?.type === DIFF_TYPE;
    if (leveled) {
      this.exerciseState.clearMilestone();
    }

    if (isCorrect) {
      this.stats.updateBestStreak(STATS_KEY, this.exerciseState.streak());
    }
  }

  private showLevelNotification(
    fromEmoji: string,
    fromName: string,
    emoji: string,
    name: string,
    direction: 'up' | 'down'
  ): void {
    this.exerciseState.clearMilestone();
    if (this.levelUpTimer) clearTimeout(this.levelUpTimer);
    if (this.flashTimer) clearTimeout(this.flashTimer);
    this.levelFlash.set(direction);
    this.levelUpInfo.set({ fromEmoji, fromName, emoji, name, direction });
    this.flashTimer = setTimeout(() => this.levelFlash.set(null), 600);
    this.levelUpTimer = setTimeout(() => this.levelUpInfo.set(null), 2500);
  }
}
