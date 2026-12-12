/**
 * User model representing a Schlaufuchs user account
 */
export interface User {
  id: string;
  username: string;
  avatar_style: string;
  created_at: string;
  last_active_at: string;
  math_daily_goal: number;
  clock_daily_goal: number;
  vocab_daily_goal: number;
  englisch_daily_goal?: number;
  /** Catalog exercise id → daily correct-answer target */
  daily_goals_by_exercise?: Record<string, number>;
  difficulty_levels?: DifficultyLevels;
  math_number_range?: number;
}

/**
 * Data required to create a new user
 */
export interface CreateUserData {
  username: string;
  avatar_style: string;
}

/**
 * Difficulty state for a single exercise type
 */
export interface DifficultyState {
  level: number;
  streak: number;
  recentResults: boolean[];
}

/**
 * Per-type difficulty levels stored in users.difficulty_levels
 */
export type DifficultyOperationType =
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'numberSequences'
  | 'wordProblems'
  | 'wechselgeld';

export type DifficultyLevels = Partial<Record<DifficultyOperationType, DifficultyState>>;

/**
 * Available avatar styles from DiceBear
 */
export type AvatarStyle =
  | 'adventurer'
  | 'avataaars'
  | 'fun-emoji'
  | 'lorelei'
  | 'bottts'
  | 'pixel-art';
