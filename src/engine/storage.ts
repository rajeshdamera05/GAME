import {
  ActiveGameState,
  Difficulty,
  GameMode,
  PersistedData,
  ThemeId,
} from '../types/sudoku';

const STORAGE_KEY_V2 = 'gridnova_sudoku_save_v2';
const LEGACY_STORAGE_KEY_V1 = 'prk_sudoku_save_v1';

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString(todayStr: string): string {
  const [y, m, d] = todayStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function createEmptyModeCompletions(): Record<GameMode, number> {
  return {
    classic: 0,
    mini: 0,
    six: 0,
    killer: 0,
    hex: 0,
    adventure: 0,
    'time-attack': 0,
    daily: 0,
  };
}

export function getDefaultData(): PersistedData {
  return {
    schemaVersion: 2,
    activeGame: null,
    stats: {
      gamesPlayed: 0,
      gamesCompleted: 0,
      totalMistakes: 0,
      totalHintsUsed: 0,
      totalTimeSeconds: 0,
      currentStreak: 0,
      longestStreak: 0,
      totalCoinsEarned: 60,
      totalStarsEarned: 0,
      modeCompletions: createEmptyModeCompletions(),
      byDifficulty: {
        [Difficulty.EASY]: { completed: 0, bestTimeSeconds: null },
        [Difficulty.MEDIUM]: { completed: 0, bestTimeSeconds: null },
        [Difficulty.HARD]: { completed: 0, bestTimeSeconds: null },
        [Difficulty.EXPERT]: { completed: 0, bestTimeSeconds: null },
      },
      timeAttack: {
        300: { limitSeconds: 300, completed: 0, bestScore: 0, bestRemainingSeconds: null },
        600: { limitSeconds: 600, completed: 0, bestScore: 0, bestRemainingSeconds: null },
        900: { limitSeconds: 900, completed: 0, bestScore: 0, bestRemainingSeconds: null },
        1800: { limitSeconds: 1800, completed: 0, bestScore: 0, bestRemainingSeconds: null },
      },
    },
    daily: {
      completedDates: [],
      dailyStreak: 0,
      longestDailyStreak: 0,
      sevenDayBadgeUnlocked: false,
    },
    loginRewards: {
      lastClaimDate: null,
      consecutiveDays: 0,
      claimedDaysInCycle: [],
      totalClaims: 0,
    },
    adventure: {
      unlockedLevel: 1,
      levelStars: {},
      completedWorldCelebrations: [],
    },
    achievements: [],
    profile: {
      name: 'Nova Player',
      avatarId: 'nova',
      xp: 0,
      level: 1,
    },
    coins: 60,
    unlockedThemes: [ThemeId.CLASSIC_LIGHT, ThemeId.MIDNIGHT_BLUE],
    activeTheme: ThemeId.MIDNIGHT_BLUE,
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      vibrationEnabled: true,
      mistakeLimit: 3,
      autoRemoveNotes: true,
      highlightPeers: true,
      highlightSameNumbers: true,
      reducedMotion: false,
      highContrast: false,
      numberSize: 'normal',
      controlLayout: 'right',
      tutorialCompleted: false,
    },
  };
}

function migrateActiveGame(raw: unknown): ActiveGameState | null {
  if (!raw || typeof raw !== 'object') return null;
  const g = raw as Partial<ActiveGameState>;
  if (!Array.isArray(g.initialPuzzle) || !Array.isArray(g.solution) || !Array.isArray(g.userGrid)) {
    return null;
  }
  const size = g.size ?? g.solution.length ?? 9;
  const boxRows = g.boxRows ?? (size === 4 ? 2 : size === 6 ? 2 : size === 16 ? 4 : 3);
  const boxCols = g.boxCols ?? (size === 4 ? 2 : size === 6 ? 3 : size === 16 ? 4 : 3);
  const boardKind =
    g.boardKind ??
    (g.cages && g.cages.length > 0
      ? 'killer'
      : size === 4
      ? '4x4'
      : size === 6
      ? '6x6'
      : size === 16
      ? '16x16'
      : '9x9');
  const mode = g.mode ?? (g.isDaily ? 'daily' : 'classic');

  return {
    id: g.id || `${Date.now()}`,
    mode,
    boardKind,
    size,
    boxRows,
    boxCols,
    difficulty: g.difficulty || Difficulty.MEDIUM,
    initialPuzzle: g.initialPuzzle,
    solution: g.solution,
    userGrid: g.userGrid,
    notes: Array.isArray(g.notes)
      ? g.notes
      : Array.from({ length: size }, () => Array.from({ length: size }, () => [])),
    cages: g.cages,
    elapsedSeconds: typeof g.elapsedSeconds === 'number' ? g.elapsedSeconds : 0,
    mistakes: typeof g.mistakes === 'number' ? g.mistakes : 0,
    hintsUsed: typeof g.hintsUsed === 'number' ? g.hintsUsed : 0,
    maxHints: typeof g.maxHints === 'number' ? g.maxHints : 3,
    score: typeof g.score === 'number' ? g.score : 0,
    isDaily: Boolean(g.isDaily),
    dailyDate: g.dailyDate ?? null,
    adventureLevel: g.adventureLevel,
    timeAttackLimitSeconds: g.timeAttackLimitSeconds,
    timeRemainingSeconds: g.timeRemainingSeconds,
    status: g.status || 'playing',
    lossReason: g.lossReason,
    rewardClaimed: Boolean(g.rewardClaimed ?? g.status === 'won'),
    history: Array.isArray(g.history) && g.history.length > 0
      ? g.history
      : [{ userGrid: g.userGrid, notes: g.notes || [] }],
    historyIndex: typeof g.historyIndex === 'number' ? g.historyIndex : 0,
    createdAt: typeof g.createdAt === 'number' ? g.createdAt : Date.now(),
  };
}

export function migratePersistedData(parsed: Partial<PersistedData>): PersistedData {
  const fallback = getDefaultData();
  const migratedGame = migrateActiveGame(parsed.activeGame);
  const completedCount = parsed.stats?.gamesCompleted ?? 0;

  return {
    schemaVersion: 2,
    activeGame: migratedGame,
    stats: {
      ...fallback.stats,
      ...(parsed.stats || {}),
      totalCoinsEarned:
        typeof parsed.stats?.totalCoinsEarned === 'number'
          ? parsed.stats.totalCoinsEarned
          : Math.max(fallback.coins, typeof parsed.coins === 'number' ? parsed.coins : fallback.coins),
      totalStarsEarned:
        typeof parsed.stats?.totalStarsEarned === 'number'
          ? parsed.stats.totalStarsEarned
          : completedCount * 2,
      modeCompletions: {
        ...createEmptyModeCompletions(),
        ...(parsed.stats?.modeCompletions || {}),
      },
      byDifficulty: {
        ...fallback.stats.byDifficulty,
        ...(parsed.stats?.byDifficulty || {}),
      },
      timeAttack: {
        ...fallback.stats.timeAttack,
        ...(parsed.stats?.timeAttack || {}),
      },
    },
    daily: {
      ...fallback.daily,
      ...(parsed.daily || {}),
    },
    loginRewards: {
      ...fallback.loginRewards,
      ...(parsed.loginRewards || {}),
    },
    adventure: {
      ...fallback.adventure,
      ...(parsed.adventure || {}),
      levelStars: {
        ...(parsed.adventure?.levelStars || {}),
      },
      completedWorldCelebrations: Array.isArray(parsed.adventure?.completedWorldCelebrations)
        ? parsed.adventure.completedWorldCelebrations
        : [],
    },
    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    profile: {
      ...fallback.profile,
      ...(parsed.profile || {}),
    },
    coins: typeof parsed.coins === 'number' ? parsed.coins : fallback.coins,
    unlockedThemes: Array.isArray(parsed.unlockedThemes)
      ? Array.from(new Set([ThemeId.CLASSIC_LIGHT, ThemeId.MIDNIGHT_BLUE, ...parsed.unlockedThemes]))
      : fallback.unlockedThemes,
    activeTheme: parsed.activeTheme ?? fallback.activeTheme,
    settings: {
      ...fallback.settings,
      ...(parsed.settings || {}),
    },
  };
}

export function loadPersistedData(): PersistedData {
  const fallback = getDefaultData();
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      return migratePersistedData(JSON.parse(rawV2) as Partial<PersistedData>);
    }
    // Seamless migration from legacy v1 storage so zero player progress is lost
    const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = migratePersistedData(JSON.parse(rawV1) as Partial<PersistedData>);
      savePersistedData(migrated);
      return migrated;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function savePersistedData(data: PersistedData): void {
  try {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearPersistedData(): PersistedData {
  const fresh = getDefaultData();
  savePersistedData(fresh);
  return fresh;
}
