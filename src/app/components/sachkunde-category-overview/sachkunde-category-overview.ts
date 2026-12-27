import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { sortTilesByDailyGoal, tilesForCategory } from '../../models/practice-exercise.catalog';
import { StatsService } from '../../services/stats.service';
import { StatsBadgeComponent } from '../shared/stats-badge/stats-badge.component';

@Component({
  selector: 'app-sachkunde-category-overview',
  standalone: true,
  imports: [RouterLink, FormsModule, StatsBadgeComponent],
  templateUrl: './sachkunde-category-overview.html',
  styleUrl: '../vocab-category-overview/vocab-category-overview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SachkundeCategoryOverviewComponent {
  protected stats = inject(StatsService);

  readonly correctCount = computed(() => this.stats.sachkundeCorrectCount());
  readonly incorrectCount = computed(() => this.stats.sachkundeIncorrectCount());

  readonly goalCorrect = computed(() => this.stats.categoryCorrectSum('sachkunde'));
  readonly goalTotal = computed(() => this.stats.categoryGoalSum('sachkunde'));
  readonly goalProgressPercent = computed(() => this.stats.sachkundeGoalProgressPercent());
  readonly isGoalReached = computed(() => this.stats.isSachkundeGoalReached());

  readonly goalTiles = tilesForCategory('sachkunde');
  readonly sortedGoalTiles = computed(() => {
    const goals = this.stats.goalsByExerciseMap();
    return sortTilesByDailyGoal(this.goalTiles, (id) => goals[id] ?? this.stats.goalFor(id));
  });

  readonly showGoalEditor = signal(false);
  editGoalDraft = signal<Record<string, number>>({});

  editGoal(): void {
    const draft: Record<string, number> = {};
    for (const tile of this.goalTiles) {
      draft[tile.id] = this.stats.goalFor(tile.id);
    }
    this.editGoalDraft.set(draft);
    this.showGoalEditor.set(true);
  }

  updateDraft(exerciseId: string, value: string | number): void {
    const n = typeof value === 'number' ? value : parseInt(String(value), 10);
    this.editGoalDraft.set({
      ...this.editGoalDraft(),
      [exerciseId]: Number.isFinite(n) ? n : 1,
    });
  }

  saveGoal(): void {
    this.stats.setGoalsForCategory('sachkunde', this.editGoalDraft());
    this.showGoalEditor.set(false);
  }

  cancelGoalEdit(): void {
    this.showGoalEditor.set(false);
  }
}
