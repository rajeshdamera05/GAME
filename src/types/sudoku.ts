export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  EXPERT = 'expert',
}

export enum ThemeId {
  CLASSIC_LIGHT = 'classic-light',
  MIDNIGHT_BLUE = 'midnight-blue',
  DARK_MODE = 'dark-mode',
  EMERALD = 'emerald',
  PURPLE_NEON = 'purple-neon',
  GOLDEN_GALAXY = 'golden-galaxy',
  CYBER_OCEAN = 'cyber-ocean',
  CRIMSON_NOVA = 'crimson-nova',
  CRYSTAL_ICE = 'crystal-ice',
  COSMIC_SUNSET = 'cosmic-sunset',
}

export type GameMode =
  | 'classic'
  | 'mini'
  | 'six'
  | 'killer'
  | 'hex'
  | 'adventure'
  | 'time-attack'
  | 'daily';

export type BoardKind = '4x4' | '6x6' | '9x9' | 'killer' | '16x16';

export type ScreenView =
  | 'home'
  | 'levels'
  | 'modes'
  | 'adventure'
  | 'daily'
  | 'rewards'
  | 'time-attack'
  | 'achievements'
  | 'store'
  | 'stats'
  | 'profile'
  | 'tutorial'
  | 'settings'
  | 'about'
  | 'game';

export type GameStatus = 'playing' | 'paused' | 'won' | 'lost';

export type Grid = number[][]; // NxN, 0 means empty
export type NotesGrid = number[][][]; // NxN array of sorted candidate numbers

export interface KillerCage {
  id: number;
  sum: number;
  cells: Array<[number, number]>;
}

export interface HistoryEntry {
  userGrid: Grid;
  notes: NotesGrid;
}

export type HintTechnique =
  | 'naked-single'
  | 'hidden-single-row'
  | 'hidden-single-col'
  | 'hidden-single-box'
  | 'cage-sum'
  | 'candidate-elimination'
  | 'solution-reveal';

export interface HintFeedback {
  row: number;
  col: number;
  value: number;
  technique: HintTechnique;
  label: string;
  reason: string;
  relatedCells?: Array<[number, number]>;
}

export interface ActiveGameState {
  id: string;
  mode: GameMode;
  boardKind: BoardKind;
  size: number;
  boxRows: number;
  boxCols: number;
  difficulty: Difficulty;
  initialPuzzle: Grid;
  solution: Grid;
  userGrid: Grid;
  notes: NotesGrid;
  cages?: KillerCage[];
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  maxHints: number;
  score: number;
  isDaily: boolean;
  dailyDate: string | null;
  adventureLevel?: number;
  timeAttackLimitSeconds?: number;
  timeRemainingSeconds?: number;
  status: GameStatus;
  lossReason?: 'mistakes' | 'timeout';
  rewardClaimed?: boolean;
  history: HistoryEntry[];
  historyIndex: number;
  createdAt: number;
}

export interface DifficultyStats {
  completed: number;
  bestTimeSeconds: number | null;
}

export interface TimeAttackRecord {
  limitSeconds: number;
  completed: number;
  bestScore: number;
  bestRemainingSeconds: number | null;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesCompleted: number;
  totalMistakes: number;
  totalHintsUsed: number;
  totalTimeSeconds: number;
  currentStreak: number;
  longestStreak: number;
  totalCoinsEarned: number;
  totalStarsEarned: number;
  modeCompletions: Record<GameMode, number>;
  byDifficulty: Record<Difficulty, DifficultyStats>;
  timeAttack: Record<number, TimeAttackRecord>;
}

export interface DailyChallengeState {
  completedDates: string[]; // YYYY-MM-DD
  dailyStreak: number;
  longestDailyStreak: number;
  sevenDayBadgeUnlocked: boolean;
}

export interface LoginRewardsState {
  lastClaimDate: string | null; // YYYY-MM-DD
  consecutiveDays: number; // 1..7 cycle
  claimedDaysInCycle: number[]; // indices 1..7
  totalClaims: number;
}

export interface AdventureState {
  unlockedLevel: number; // 1..100
  levelStars: Record<number, 1 | 2 | 3>;
  completedWorldCelebrations: number[]; // world ids 1..5
}

export type AchievementId =
  | 'first-victory'
  | 'perfect-grid'
  | 'hintless-hero'
  | 'speed-solver'
  | 'daily-champion'
  | 'puzzle-veteran'
  | 'expert-mind'
  | 'coin-collector'
  | 'adventure-master'
  | 'mode-explorer'
  | 'killer-specialist'
  | 'time-attack-winner';

export interface AchievementRecord {
  id: AchievementId;
  unlockedAt: number;
}

export interface ProfileState {
  name: string;
  avatarId: string;
  xp: number;
  level: number;
}

export type NumberSizeOption = 'normal' | 'large' | 'xl';
export type ControlLayoutOption = 'right' | 'left';

export interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  mistakeLimit: number; // 3, 5, or 0 (unlimited)
  autoRemoveNotes: boolean;
  highlightPeers: boolean;
  highlightSameNumbers: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  numberSize: NumberSizeOption;
  controlLayout: ControlLayoutOption;
  tutorialCompleted: boolean;
}

export interface VictorySummary {
  gameId: string;
  mode: GameMode;
  boardKind: BoardKind;
  difficulty: Difficulty;
  elapsedSeconds: number;
  timeRemainingSeconds?: number;
  mistakes: number;
  hintsUsed: number;
  score: number;
  stars: 1 | 2 | 3;
  isNewBestTime: boolean;
  isDaily: boolean;
  adventureLevel?: number;
  unlockedNextAdventureLevel?: boolean;
  completedWorldId?: number | null;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  newAchievements: AchievementId[];
  coinsBreakdown: {
    base: number;
    noMistakes: number;
    noHints: number;
    dailyBonus: number;
    streakBonus: number;
    worldBonus: number;
    total: number;
  };
  unlockedSevenDayBadge: boolean;
}

export interface PersistedData {
  schemaVersion: number;
  activeGame: ActiveGameState | null;
  stats: PlayerStats;
  daily: DailyChallengeState;
  loginRewards: LoginRewardsState;
  adventure: AdventureState;
  achievements: AchievementRecord[];
  profile: ProfileState;
  coins: number;
  unlockedThemes: ThemeId[];
  activeTheme: ThemeId;
  settings: SettingsState;
}
