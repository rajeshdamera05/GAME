import {
  AchievementId,
  Difficulty,
  GameMode,
  PersistedData,
} from '../types/sudoku';

// ============================================================
// Player Profile, XP, Levels (1..100) & Ranks
// ============================================================
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  // Smooth curve: L2=150, L5=900, L10=2900, L20=10k, L50=60k, L100=240k
  return Math.round(75 * (level - 1) + 22 * (level - 1) * (level - 1));
}

export function getLevelFromXp(xp: number): number {
  let lvl = 1;
  while (lvl < 100 && xp >= xpForLevel(lvl + 1)) {
    lvl++;
  }
  return lvl;
}

export function getXpProgress(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
  isMax: boolean;
} {
  const level = getLevelFromXp(xp);
  if (level >= 100) {
    return {
      level: 100,
      currentLevelXp: xp,
      nextLevelXp: xp,
      percent: 100,
      isMax: true,
    };
  }
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const span = Math.max(1, next - base);
  return {
    level,
    currentLevelXp: xp - base,
    nextLevelXp: span,
    percent: Math.min(100, Math.round(((xp - base) / span) * 100)),
    isMax: false,
  };
}

export function getRankTitle(level: number): string {
  if (level >= 100) return 'Grandmaster';
  if (level >= 50) return 'Nova Champion';
  if (level >= 35) return 'Grid Master';
  if (level >= 20) return 'Sudoku Expert';
  if (level >= 10) return 'Logic Hunter';
  if (level >= 5) return 'Puzzle Explorer';
  return 'Grid Beginner';
}

export const RANK_MILESTONES = [
  { level: 1, title: 'Grid Beginner' },
  { level: 5, title: 'Puzzle Explorer' },
  { level: 10, title: 'Logic Hunter' },
  { level: 20, title: 'Sudoku Expert' },
  { level: 35, title: 'Grid Master' },
  { level: 50, title: 'Nova Champion' },
  { level: 100, title: 'Grandmaster' },
];

export interface AvatarOption {
  id: string;
  label: string;
  bgFrom: string;
  bgTo: string;
  symbol: 'nova' | 'grid' | 'crown' | 'prism' | 'orbit' | 'compass' | 'bolt' | 'shield';
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'nova', label: 'Nova Star', bgFrom: '#287BFF', bgTo: '#00D9FF', symbol: 'nova' },
  { id: 'grid', label: 'Grid Core', bgFrom: '#1D4ED8', bgTo: '#8758FF', symbol: 'grid' },
  { id: 'crown', label: 'Golden Crown', bgFrom: '#D97706', bgTo: '#FFC857', symbol: 'crown' },
  { id: 'prism', label: 'Ice Prism', bgFrom: '#0284C7', bgTo: '#67E8F9', symbol: 'prism' },
  { id: 'orbit', label: 'Cosmos', bgFrom: '#6D28D9', bgTo: '#C084FC', symbol: 'orbit' },
  { id: 'compass', label: 'Explorer', bgFrom: '#059669', bgTo: '#34D399', symbol: 'compass' },
  { id: 'bolt', label: 'Speedster', bgFrom: '#E11D48', bgTo: '#FB7185', symbol: 'bolt' },
  { id: 'shield', label: 'Guardian', bgFrom: '#334155', bgTo: '#94A3B8', symbol: 'shield' },
];

export function getAvatarById(id: string): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === id) || AVATAR_OPTIONS[0];
}

// ============================================================
// Adventure Mode — 5 Worlds, 100 Levels
// ============================================================
export interface AdventureWorld {
  id: number;
  name: string;
  subtitle: string;
  startLevel: number;
  endLevel: number;
  accentHex: string;
  bgImage: string;
  gradientFallback: string;
  completionCoins: number;
}

export const ADVENTURE_WORLDS: AdventureWorld[] = [
  {
    id: 1,
    name: 'Crystal Islands',
    subtitle: 'Tranquil floating spires designed to build confident scanning.',
    startLevel: 1,
    endLevel: 20,
    accentHex: '#00D9FF',
    bgImage: '/src/assets/images/world_crystal_islands_1798260870412.jpg',
    gradientFallback: 'from-sky-900 via-blue-950 to-slate-950',
    completionCoins: 250,
  },
  {
    id: 2,
    name: 'Neon City',
    subtitle: 'Sleek towers that introduce tighter logic chains and pairs.',
    startLevel: 21,
    endLevel: 40,
    accentHex: '#287BFF',
    bgImage: '/src/assets/images/world_neon_city_1798260871692.jpg',
    gradientFallback: 'from-blue-950 via-indigo-950 to-slate-950',
    completionCoins: 250,
  },
  {
    id: 3,
    name: 'Mystic Forest',
    subtitle: 'Ancient emerald grids testing patience and candidate notes.',
    startLevel: 41,
    endLevel: 60,
    accentHex: '#10B981',
    bgImage: '/src/assets/images/world_mystic_forest_1798260869186.jpg',
    gradientFallback: 'from-emerald-950 via-teal-950 to-slate-950',
    completionCoins: 250,
  },
  {
    id: 4,
    name: 'Cosmic Galaxy',
    subtitle: 'Nebula puzzles where sharp deduction cuts through sparse clues.',
    startLevel: 61,
    endLevel: 80,
    accentHex: '#8758FF',
    bgImage: '/src/assets/images/world_cosmic_galaxy_1798260870746.jpg',
    gradientFallback: 'from-violet-950 via-indigo-950 to-slate-950',
    completionCoins: 250,
  },
  {
    id: 5,
    name: 'Nova Universe',
    subtitle: 'Grandmaster-tier grids orbiting the brightest nova core.',
    startLevel: 81,
    endLevel: 100,
    accentHex: '#FFC857',
    bgImage: '/src/assets/images/world_nova_universe_1798260870696.jpg',
    gradientFallback: 'from-amber-950 via-slate-950 to-indigo-950',
    completionCoins: 500,
  },
];

export function getWorldForLevel(level: number): AdventureWorld {
  const clamped = Math.max(1, Math.min(100, level));
  return (
    ADVENTURE_WORLDS.find((w) => clamped >= w.startLevel && clamped <= w.endLevel) ||
    ADVENTURE_WORLDS[0]
  );
}

export function getAdventureLevelConfig(level: number): {
  level: number;
  world: AdventureWorld;
  difficulty: Difficulty;
  clues: number;
  isBoss: boolean;
} {
  const clamped = Math.max(1, Math.min(100, level));
  const world = getWorldForLevel(clamped);
  const progress = (clamped - 1) / 99; // 0..1
  // Smooth clue taper from 47 clues down to 23 clues
  const clues = Math.round(47 - progress * 24);
  let difficulty: Difficulty = Difficulty.EASY;
  if (clamped >= 76) difficulty = Difficulty.EXPERT;
  else if (clamped >= 51) difficulty = Difficulty.HARD;
  else if (clamped >= 21) difficulty = Difficulty.MEDIUM;
  const isBoss = clamped % 20 === 0;
  return { level: clamped, world, difficulty, clues, isBoss };
}

// ============================================================
// 7-Day Daily Login Rewards
// ============================================================
export const LOGIN_REWARD_DAYS: Array<{ day: number; coins: number; label: string }> = [
  { day: 1, coins: 20, label: 'Day 1' },
  { day: 2, coins: 30, label: 'Day 2' },
  { day: 3, coins: 40, label: 'Day 3' },
  { day: 4, coins: 50, label: 'Day 4' },
  { day: 5, coins: 60, label: 'Day 5' },
  { day: 6, coins: 75, label: 'Day 6' },
  { day: 7, coins: 150, label: 'Day 7' },
];

// ============================================================
// Achievements System
// ============================================================
export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  goal: number;
  rewardCoins: number;
  getProgress: (data: PersistedData, lastGame?: { mistakes: number; hintsUsed: number; elapsedSeconds: number; mode: GameMode }) => number;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-victory',
    title: 'First Victory',
    description: 'Complete your first Sudoku puzzle.',
    goal: 1,
    rewardCoins: 25,
    getProgress: (d) => d.stats.gamesCompleted,
  },
  {
    id: 'perfect-grid',
    title: 'Perfect Grid',
    description: 'Finish any puzzle with zero mistakes.',
    goal: 1,
    rewardCoins: 40,
    getProgress: (d, last) =>
      d.achievements.some((a) => a.id === 'perfect-grid')
        ? 1
        : last && last.mistakes === 0
        ? 1
        : 0,
  },
  {
    id: 'hintless-hero',
    title: 'Hintless Hero',
    description: 'Complete a puzzle without using hints.',
    goal: 1,
    rewardCoins: 40,
    getProgress: (d, last) =>
      d.achievements.some((a) => a.id === 'hintless-hero')
        ? 1
        : last && last.hintsUsed === 0
        ? 1
        : 0,
  },
  {
    id: 'speed-solver',
    title: 'Speed Solver',
    description: 'Solve a Classic, Daily, or Adventure 9×9 grid in under 3 minutes.',
    goal: 1,
    rewardCoins: 75,
    getProgress: (d, last) => {
      if (d.achievements.some((a) => a.id === 'speed-solver')) return 1;
      if (
        last &&
        (last.mode === 'classic' || last.mode === 'daily' || last.mode === 'adventure') &&
        last.elapsedSeconds > 0 &&
        last.elapsedSeconds <= 180
      ) {
        return 1;
      }
      const bests = Object.values(d.stats.byDifficulty)
        .map((s) => s.bestTimeSeconds)
        .filter((v): v is number => v !== null);
      return bests.some((b) => b <= 180) ? 1 : 0;
    },
  },
  {
    id: 'daily-champion',
    title: 'Daily Champion',
    description: 'Complete 7 daily challenges in a row.',
    goal: 7,
    rewardCoins: 150,
    getProgress: (d) => Math.max(d.daily.dailyStreak, d.daily.longestDailyStreak),
  },
  {
    id: 'puzzle-veteran',
    title: 'Puzzle Veteran',
    description: 'Complete 100 total Sudoku puzzles.',
    goal: 100,
    rewardCoins: 250,
    getProgress: (d) => d.stats.gamesCompleted,
  },
  {
    id: 'expert-mind',
    title: 'Expert Mind',
    description: 'Complete 10 Expert difficulty puzzles.',
    goal: 10,
    rewardCoins: 200,
    getProgress: (d) => d.stats.byDifficulty[Difficulty.EXPERT].completed,
  },
  {
    id: 'coin-collector',
    title: 'Coin Collector',
    description: 'Earn 1,000 lifetime coins.',
    goal: 1000,
    rewardCoins: 120,
    getProgress: (d) => d.stats.totalCoinsEarned,
  },
  {
    id: 'adventure-master',
    title: 'Adventure Master',
    description: 'Complete all 100 Adventure Mode levels.',
    goal: 100,
    rewardCoins: 500,
    getProgress: (d) => Object.keys(d.adventure.levelStars).length,
  },
  {
    id: 'mode-explorer',
    title: 'Mode Explorer',
    description: 'Win at least one game in 4 different Sudoku modes.',
    goal: 4,
    rewardCoins: 90,
    getProgress: (d) =>
      Object.values(d.stats.modeCompletions).filter((count) => count > 0).length,
  },
  {
    id: 'killer-specialist',
    title: 'Cage Breaker',
    description: 'Solve a Killer Sudoku puzzle.',
    goal: 1,
    rewardCoins: 80,
    getProgress: (d) => d.stats.modeCompletions.killer || 0,
  },
  {
    id: 'time-attack-winner',
    title: 'Beat The Clock',
    description: 'Win a Time Attack countdown puzzle.',
    goal: 1,
    rewardCoins: 85,
    getProgress: (d) => d.stats.modeCompletions['time-attack'] || 0,
  },
];

export function evaluateNewAchievements(
  data: PersistedData,
  lastGame?: { mistakes: number; hintsUsed: number; elapsedSeconds: number; mode: GameMode }
): { unlocked: AchievementId[]; bonusCoins: number } {
  const existing = new Set(data.achievements.map((a) => a.id));
  const unlocked: AchievementId[] = [];
  let bonusCoins = 0;

  for (const def of ACHIEVEMENTS) {
    if (existing.has(def.id)) continue;
    const progress = def.getProgress(data, lastGame);
    if (progress >= def.goal) {
      unlocked.push(def.id);
      bonusCoins += def.rewardCoins;
    }
  }

  return { unlocked, bonusCoins };
}

export function getFavoriteMode(data: PersistedData): GameMode {
  let best: GameMode = 'classic';
  let bestCount = -1;
  (Object.entries(data.stats.modeCompletions) as Array<[GameMode, number]>).forEach(
    ([mode, count]) => {
      if (count > bestCount) {
        bestCount = count;
        best = mode;
      }
    }
  );
  return best;
}
