import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Loader2 } from 'lucide-react';
import {
  ActiveGameState,
  Difficulty,
  GameMode,
  GameStatus,
  HintFeedback,
  PersistedData,
  ScreenView,
  SettingsState,
  ThemeId,
  VictorySummary,
} from './types/sudoku';
import { THEMES } from './engine/themes';
import { soundEngine } from './engine/sound';
import {
  calculateVictoryMetrics,
  cloneGrid,
  cloneNotes,
  createEmptyNotes,
  generateSudoku,
  getSmartHint,
  isPuzzleSolved,
} from './engine/sudoku';
import {
  generateHexSudoku,
  generateKillerSudoku,
  generateMiniSudoku,
  generateSixSudoku,
} from './engine/specialModes';
import {
  ACHIEVEMENTS,
  LOGIN_REWARD_DAYS,
  evaluateNewAchievements,
  getAdventureLevelConfig,
  getLevelFromXp,
  getWorldForLevel,
} from './engine/progression';
import {
  clearPersistedData,
  getTodayDateString,
  getYesterdayDateString,
  loadPersistedData,
  savePersistedData,
} from './engine/storage';
import { SplashScreen } from './components/SplashScreen';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { LevelsView } from './components/LevelsView';
import { SpecialModesView } from './components/SpecialModesView';
import { AdventureView } from './components/AdventureView';
import { TimeAttackView } from './components/TimeAttackView';
import { DailyView } from './components/DailyView';
import { DailyRewardsView } from './components/DailyRewardsView';
import { AchievementsView } from './components/AchievementsView';
import { ThemeStoreView } from './components/ThemeStoreView';
import { StatsView } from './components/StatsView';
import { ProfileView } from './components/ProfileView';
import { TutorialView } from './components/TutorialView';
import { SettingsView } from './components/SettingsView';
import { AboutView } from './components/AboutView';
import { GameView } from './components/GameView';

function getDailyDifficultyForDate(dateStr: string): Difficulty {
  const sum = dateStr.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const pool = [Difficulty.MEDIUM, Difficulty.HARD, Difficulty.MEDIUM, Difficulty.EXPERT];
  return pool[sum % pool.length];
}

export default function App() {
  const [data, setData] = useState<PersistedData>(() => loadPersistedData());
  const [screen, setScreen] = useState<ScreenView>('home');
  const [historyStack, setHistoryStack] = useState<ScreenView[]>(['home']);
  const [showSplash, setShowSplash] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingLabel, setGeneratingLabel] = useState('Generating puzzle...');
  const [victorySummary, setVictorySummary] = useState<VictorySummary | null>(null);
  const [hintFeedback, setHintFeedback] = useState<HintFeedback | null>(null);
  const [celebratingDigit, setCelebratingDigit] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [lastAnimatedCell, setLastAnimatedCell] = useState<{
    row: number;
    col: number;
    type: 'pop' | 'shake';
    key: number;
  } | null>(null);
  const animCounterRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const activeTheme = THEMES[data.activeTheme] || THEMES[ThemeId.MIDNIGHT_BLUE];
  const todayDate = getTodayDateString();
  const todayDifficulty = getDailyDifficultyForDate(todayDate);
  const todayCompleted = data.daily.completedDates.includes(todayDate);
  const canClaimLoginReward = data.loginRewards.lastClaimDate !== todayDate;

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  // Short splash screen auto-dismiss (avoid unnecessary delays)
  useEffect(() => {
    const id = window.setTimeout(() => setShowSplash(false), 1150);
    return () => window.clearTimeout(id);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    savePersistedData(data);
  }, [data]);

  // Sync audio & haptic preferences
  useEffect(() => {
    soundEngine.setSoundEnabled(data.settings.soundEnabled);
    soundEngine.setMusicEnabled(data.settings.musicEnabled);
    soundEngine.setVibrationEnabled(data.settings.vibrationEnabled);
  }, [
    data.settings.soundEnabled,
    data.settings.musicEnabled,
    data.settings.vibrationEnabled,
  ]);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const unlock = () => soundEngine.unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Android back-button & browser history sync
  const navigate = useCallback((target: ScreenView, replace = false) => {
    soundEngine.playClick();
    setScreen(target);
    setHistoryStack((prev) => {
      if (target === 'home') return ['home'];
      if (replace) return [...prev.slice(0, -1), target];
      if (prev[prev.length - 1] === target) return prev;
      return [...prev.slice(-12), target];
    });
    try {
      window.history.pushState({ screen: target }, '');
    } catch {
      // Ignore history API restrictions
    }
  }, []);

  const handleBack = useCallback(() => {
    soundEngine.playClick();
    setHistoryStack((prev) => {
      if (prev.length <= 1) {
        setScreen('home');
        return ['home'];
      }
      const next = prev.slice(0, -1);
      setScreen(next[next.length - 1] || 'home');
      return next;
    });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setHistoryStack((prev) => {
        if (prev.length <= 1) {
          setScreen('home');
          return ['home'];
        }
        const next = prev.slice(0, -1);
        setScreen(next[next.length - 1] || 'home');
        return next;
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Game Timer (counts up for untimed modes, counts down for Time Attack)
  useEffect(() => {
    if (screen !== 'game' || data.activeGame?.status !== 'playing') {
      return;
    }

    const interval = window.setInterval(() => {
      setData((prev) => {
        const g = prev.activeGame;
        if (!g || g.status !== 'playing') return prev;

        if (g.timeRemainingSeconds !== undefined) {
          const nextRemaining = Math.max(0, g.timeRemainingSeconds - 1);
          if (nextRemaining === 0) {
            soundEngine.playMistake();
            return {
              ...prev,
              activeGame: {
                ...g,
                elapsedSeconds: g.elapsedSeconds + 1,
                timeRemainingSeconds: 0,
                status: 'lost',
                lossReason: 'timeout',
              },
              stats: {
                ...prev.stats,
                currentStreak: 0,
              },
            };
          }
          return {
            ...prev,
            activeGame: {
              ...g,
              elapsedSeconds: g.elapsedSeconds + 1,
              timeRemainingSeconds: nextRemaining,
            },
          };
        }

        return {
          ...prev,
          activeGame: {
            ...g,
            elapsedSeconds: g.elapsedSeconds + 1,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [screen, data.activeGame?.status]);

  // Unified Non-Blocking Puzzle Launcher
  const launchPuzzle = useCallback(
    (opts: {
      mode: GameMode;
      difficulty: Difficulty;
      isDaily?: boolean;
      adventureLevel?: number;
      timeAttackLimitSeconds?: number;
    }) => {
      soundEngine.playClick();
      setIsGenerating(true);
      setGeneratingLabel(
        opts.mode === 'hex'
          ? 'Building unique 16×16 grid...'
          : opts.mode === 'killer'
          ? 'Generating Killer cages...'
          : opts.adventureLevel
          ? `Preparing Level ${opts.adventureLevel}...`
          : 'Generating unique puzzle...'
      );

      // Defer synchronous generation so the UI updates smoothly first
      window.setTimeout(() => {
        let size = 9;
        let boxRows = 3;
        let boxCols = 3;
        let boardKind: ActiveGameState['boardKind'] = '9x9';
        let puzzle: number[][];
        let solution: number[][];
        let cages: ActiveGameState['cages'] | undefined;
        const dateStr = opts.isDaily ? getTodayDateString() : null;

        if (opts.mode === 'mini') {
          const gen = generateMiniSudoku(opts.difficulty);
          ({ size, boxRows, boxCols, boardKind, puzzle, solution } = gen);
        } else if (opts.mode === 'six') {
          const gen = generateSixSudoku(opts.difficulty);
          ({ size, boxRows, boxCols, boardKind, puzzle, solution } = gen);
        } else if (opts.mode === 'killer') {
          const gen = generateKillerSudoku(opts.difficulty);
          ({ size, boxRows, boxCols, boardKind, puzzle, solution, cages } = gen);
        } else if (opts.mode === 'hex') {
          const gen = generateHexSudoku(opts.difficulty);
          ({ size, boxRows, boxCols, boardKind, puzzle, solution } = gen);
        } else if (opts.adventureLevel) {
          const advCfg = getAdventureLevelConfig(opts.adventureLevel);
          const gen = generateSudoku(
            advCfg.difficulty,
            `gridnova-adv-${opts.adventureLevel}`,
            advCfg.clues
          );
          puzzle = gen.puzzle;
          solution = gen.solution;
        } else {
          const seed = dateStr ? `gridnova-daily-${dateStr}` : undefined;
          const gen = generateSudoku(opts.difficulty, seed);
          puzzle = gen.puzzle;
          solution = gen.solution;
        }

        const initialGrid = cloneGrid(puzzle);
        const userGrid = cloneGrid(puzzle);
        const notes = createEmptyNotes(size);

        const newGame: ActiveGameState = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          mode: opts.mode,
          boardKind,
          size,
          boxRows,
          boxCols,
          difficulty: opts.adventureLevel
            ? getAdventureLevelConfig(opts.adventureLevel).difficulty
            : opts.difficulty,
          initialPuzzle: initialGrid,
          solution,
          userGrid,
          notes,
          cages,
          elapsedSeconds: 0,
          mistakes: 0,
          hintsUsed: 0,
          maxHints: 3,
          score: 0,
          isDaily: Boolean(opts.isDaily),
          dailyDate: dateStr,
          adventureLevel: opts.adventureLevel,
          timeAttackLimitSeconds: opts.timeAttackLimitSeconds,
          timeRemainingSeconds: opts.timeAttackLimitSeconds,
          status: 'playing',
          rewardClaimed: false,
          history: [{ userGrid: cloneGrid(userGrid), notes: cloneNotes(notes) }],
          historyIndex: 0,
          createdAt: Date.now(),
        };

        setVictorySummary(null);
        setHintFeedback(null);
        setLastAnimatedCell(null);
        setCelebratingDigit(null);
        setData((prev) => ({
          ...prev,
          activeGame: newGame,
          stats: {
            ...prev.stats,
            gamesPlayed: prev.stats.gamesPlayed + 1,
          },
        }));
        setIsGenerating(false);
        navigate('game');
      }, 24);
    },
    [navigate]
  );

  const handleContinueGame = useCallback(() => {
    soundEngine.playClick();
    setData((prev) => {
      if (!prev.activeGame) return prev;
      return {
        ...prev,
        activeGame: {
          ...prev.activeGame,
          status: prev.activeGame.status === 'paused' ? 'playing' : prev.activeGame.status,
        },
      };
    });
    navigate('game');
  }, [navigate]);

  // Complete victory with duplicate-reward guard, XP, level-up, Adventure unlock, and Achievements
  const handleCompleteVictory = useCallback(
    (
      prev: PersistedData,
      wonGame: ActiveGameState
    ): { nextData: PersistedData; summary: VictorySummary } => {
      // Prevent duplicate rewards if already claimed
      if (wonGame.rewardClaimed) {
        return {
          nextData: prev,
          summary: {
            gameId: wonGame.id,
            mode: wonGame.mode,
            boardKind: wonGame.boardKind,
            difficulty: wonGame.difficulty,
            elapsedSeconds: wonGame.elapsedSeconds,
            timeRemainingSeconds: wonGame.timeRemainingSeconds,
            mistakes: wonGame.mistakes,
            hintsUsed: wonGame.hintsUsed,
            score: wonGame.score,
            stars: 1,
            isNewBestTime: false,
            isDaily: wonGame.isDaily,
            adventureLevel: wonGame.adventureLevel,
            xpEarned: 0,
            leveledUp: false,
            newLevel: prev.profile.level,
            newAchievements: [],
            coinsBreakdown: {
              base: 0,
              noMistakes: 0,
              noHints: 0,
              dailyBonus: 0,
              streakBonus: 0,
              worldBonus: 0,
              total: 0,
            },
            unlockedSevenDayBadge: false,
          },
        };
      }

      const diff = wonGame.difficulty;
      const prevBest = prev.stats.byDifficulty[diff].bestTimeSeconds;
      const isNineGrid = wonGame.size === 9 && wonGame.mode !== 'killer';
      const isNewBestTime =
        isNineGrid && (prevBest === null || wonGame.elapsedSeconds < prevBest);

      const newStreak = prev.stats.currentStreak + 1;
      const newLongestStreak = Math.max(prev.stats.longestStreak, newStreak);

      // Daily Challenge tracking
      const dailyDate = wonGame.dailyDate || getTodayDateString();
      const canClaimDailyReward =
        wonGame.isDaily && !prev.daily.completedDates.includes(dailyDate);
      let nextDaily = { ...prev.daily };
      let unlockedSevenDayBadge = false;

      if (wonGame.isDaily && canClaimDailyReward) {
        const yesterday = getYesterdayDateString(dailyDate);
        const hadYesterday = prev.daily.completedDates.includes(yesterday);
        const nextDailyStreak = hadYesterday ? prev.daily.dailyStreak + 1 : 1;
        const nextLongestDaily = Math.max(prev.daily.longestDailyStreak, nextDailyStreak);
        const badgeNow = prev.daily.sevenDayBadgeUnlocked || nextDailyStreak >= 7;
        if (badgeNow && !prev.daily.sevenDayBadgeUnlocked) unlockedSevenDayBadge = true;
        nextDaily = {
          completedDates: [...prev.daily.completedDates, dailyDate],
          dailyStreak: nextDailyStreak,
          longestDailyStreak: nextLongestDaily,
          sevenDayBadgeUnlocked: badgeNow,
        };
      }

      // Compute preliminary metrics to know stars for Adventure save
      const preliminary = calculateVictoryMetrics({
        mode: wonGame.mode,
        difficulty: diff,
        elapsedSeconds: wonGame.elapsedSeconds,
        timeRemainingSeconds: wonGame.timeRemainingSeconds,
        mistakes: wonGame.mistakes,
        hintsUsed: wonGame.hintsUsed,
        currentScore: wonGame.score,
        isDaily: wonGame.isDaily,
        canClaimDailyReward,
        newStreak,
      });

      // Adventure progression & world completion detection
      let nextAdventure = {
        ...prev.adventure,
        levelStars: { ...prev.adventure.levelStars },
        completedWorldCelebrations: [...prev.adventure.completedWorldCelebrations],
      };
      let unlockedNextAdventureLevel = false;
      let completedWorldId: number | null = null;

      if (wonGame.adventureLevel) {
        const lvl = wonGame.adventureLevel;
        const oldStars = nextAdventure.levelStars[lvl] || 0;
        nextAdventure.levelStars[lvl] = Math.max(oldStars, preliminary.stars) as 1 | 2 | 3;

        if (lvl >= nextAdventure.unlockedLevel && lvl < 100) {
          nextAdventure.unlockedLevel = lvl + 1;
          unlockedNextAdventureLevel = true;
        }

        const world = getWorldForLevel(lvl);
        const worldAllDone = Array.from(
          { length: world.endLevel - world.startLevel + 1 },
          (_, i) => world.startLevel + i
        ).every((wLvl) => nextAdventure.levelStars[wLvl] !== undefined);

        if (worldAllDone && !nextAdventure.completedWorldCelebrations.includes(world.id)) {
          nextAdventure.completedWorldCelebrations.push(world.id);
          completedWorldId = world.id;
        }
      }

      const finalMetrics = calculateVictoryMetrics({
        mode: wonGame.mode,
        difficulty: diff,
        elapsedSeconds: wonGame.elapsedSeconds,
        timeRemainingSeconds: wonGame.timeRemainingSeconds,
        mistakes: wonGame.mistakes,
        hintsUsed: wonGame.hintsUsed,
        currentScore: wonGame.score,
        isDaily: wonGame.isDaily,
        canClaimDailyReward,
        newStreak,
        completedWorldId,
      });

      // Update Time Attack records
      const nextTimeAttack = { ...prev.stats.timeAttack };
      if (wonGame.timeAttackLimitSeconds && wonGame.timeRemainingSeconds !== undefined) {
        const lim = wonGame.timeAttackLimitSeconds;
        const curRec = nextTimeAttack[lim] || {
          limitSeconds: lim,
          completed: 0,
          bestScore: 0,
          bestRemainingSeconds: null,
        };
        nextTimeAttack[lim] = {
          limitSeconds: lim,
          completed: curRec.completed + 1,
          bestScore: Math.max(curRec.bestScore, finalMetrics.finalScore),
          bestRemainingSeconds:
            curRec.bestRemainingSeconds === null
              ? wonGame.timeRemainingSeconds
              : Math.max(curRec.bestRemainingSeconds, wonGame.timeRemainingSeconds),
        };
      }

      const nextXp = prev.profile.xp + finalMetrics.xpEarned;
      const newLevel = getLevelFromXp(nextXp);
      const leveledUp = newLevel > prev.profile.level;

      const interimData: PersistedData = {
        ...prev,
        activeGame: {
          ...wonGame,
          score: finalMetrics.finalScore,
          status: 'won',
          rewardClaimed: true,
        },
        coins: prev.coins + finalMetrics.coinsBreakdown.total,
        daily: nextDaily,
        adventure: nextAdventure,
        profile: {
          ...prev.profile,
          xp: nextXp,
          level: newLevel,
        },
        stats: {
          ...prev.stats,
          gamesCompleted: prev.stats.gamesCompleted + 1,
          totalTimeSeconds: prev.stats.totalTimeSeconds + wonGame.elapsedSeconds,
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
          totalCoinsEarned: prev.stats.totalCoinsEarned + finalMetrics.coinsBreakdown.total,
          totalStarsEarned: prev.stats.totalStarsEarned + finalMetrics.stars,
          modeCompletions: {
            ...prev.stats.modeCompletions,
            [wonGame.mode]: (prev.stats.modeCompletions[wonGame.mode] || 0) + 1,
          },
          byDifficulty: {
            ...prev.stats.byDifficulty,
            [diff]: {
              completed: prev.stats.byDifficulty[diff].completed + (isNineGrid ? 1 : 0),
              bestTimeSeconds: isNewBestTime ? wonGame.elapsedSeconds : prevBest,
            },
          },
          timeAttack: nextTimeAttack,
        },
      };

      const { unlocked: newAchievements, bonusCoins: achCoins } = evaluateNewAchievements(
        interimData,
        {
          mistakes: wonGame.mistakes,
          hintsUsed: wonGame.hintsUsed,
          elapsedSeconds: wonGame.elapsedSeconds,
          mode: wonGame.mode,
        }
      );

      const finalData: PersistedData =
        newAchievements.length > 0
          ? {
              ...interimData,
              coins: interimData.coins + achCoins,
              stats: {
                ...interimData.stats,
                totalCoinsEarned: interimData.stats.totalCoinsEarned + achCoins,
              },
              achievements: [
                ...interimData.achievements,
                ...newAchievements.map((id) => ({ id, unlockedAt: Date.now() })),
              ],
            }
          : interimData;

      if (newAchievements.length > 0) {
        const firstDef = ACHIEVEMENTS.find((a) => a.id === newAchievements[0]);
        showToast(
          `Achievement unlocked: ${firstDef?.title || newAchievements[0]} (+${achCoins} coins)`
        );
      }

      const summary: VictorySummary = {
        gameId: wonGame.id,
        mode: wonGame.mode,
        boardKind: wonGame.boardKind,
        difficulty: diff,
        elapsedSeconds: wonGame.elapsedSeconds,
        timeRemainingSeconds: wonGame.timeRemainingSeconds,
        mistakes: wonGame.mistakes,
        hintsUsed: wonGame.hintsUsed,
        score: finalMetrics.finalScore,
        stars: finalMetrics.stars,
        isNewBestTime,
        isDaily: wonGame.isDaily,
        adventureLevel: wonGame.adventureLevel,
        unlockedNextAdventureLevel,
        completedWorldId,
        xpEarned: finalMetrics.xpEarned,
        leveledUp,
        newLevel,
        newAchievements,
        coinsBreakdown: finalMetrics.coinsBreakdown,
        unlockedSevenDayBadge,
      };

      return { nextData: finalData, summary };
    },
    [showToast]
  );

  const handleEnterNumber = useCallback(
    (row: number, col: number, num: number, notesMode: boolean) => {
      setData((prev) => {
        const game = prev.activeGame;
        if (!game || game.status !== 'playing') return prev;
        if (game.initialPuzzle[row][col] !== 0) return prev;

        const nextGrid = cloneGrid(game.userGrid);
        const nextNotes = cloneNotes(game.notes);

        if (notesMode) {
          if (nextGrid[row][col] !== 0) nextGrid[row][col] = 0;
          const cellNotes = nextNotes[row][col];
          const idx = cellNotes.indexOf(num);
          if (idx >= 0) cellNotes.splice(idx, 1);
          else {
            cellNotes.push(num);
            cellNotes.sort((a, b) => a - b);
          }
          soundEngine.playNoteToggle();

          const nextHistory = [
            ...game.history.slice(0, game.historyIndex + 1),
            { userGrid: cloneGrid(nextGrid), notes: cloneNotes(nextNotes) },
          ];
          return {
            ...prev,
            activeGame: {
              ...game,
              userGrid: nextGrid,
              notes: nextNotes,
              history: nextHistory,
              historyIndex: nextHistory.length - 1,
            },
          };
        }

        if (nextGrid[row][col] === num) {
          soundEngine.playSelectNumber();
          return prev;
        }

        const isCorrect = game.solution[row][col] === num;
        const wasAlreadyCorrect = game.userGrid[row][col] === game.solution[row][col];

        nextGrid[row][col] = num;
        nextNotes[row][col] = [];

        if (isCorrect && prev.settings.autoRemoveNotes) {
          for (let i = 0; i < game.size; i++) {
            nextNotes[row][i] = nextNotes[row][i].filter((n) => n !== num);
            nextNotes[i][col] = nextNotes[i][col].filter((n) => n !== num);
          }
          const br = Math.floor(row / game.boxRows) * game.boxRows;
          const bc = Math.floor(col / game.boxCols) * game.boxCols;
          for (let r = br; r < br + game.boxRows; r++) {
            for (let c = bc; c < bc + game.boxCols; c++) {
              nextNotes[r][c] = nextNotes[r][c].filter((n) => n !== num);
            }
          }
        }

        const animKey = ++animCounterRef.current;
        setLastAnimatedCell({
          row,
          col,
          type: isCorrect ? 'pop' : 'shake',
          key: animKey,
        });

        let nextMistakes = game.mistakes;
        let nextTotalMistakes = prev.stats.totalMistakes;
        let nextScore = game.score;
        let nextStatus: GameStatus = game.status;
        let nextCurrentStreak = prev.stats.currentStreak;
        let lossReason: ActiveGameState['lossReason'];

        if (isCorrect) {
          if (!wasAlreadyCorrect) nextScore += 50;
        } else {
          nextMistakes += 1;
          nextTotalMistakes += 1;
          nextScore = Math.max(0, nextScore - 100);
          soundEngine.playMistake();

          if (prev.settings.mistakeLimit > 0 && nextMistakes >= prev.settings.mistakeLimit) {
            nextStatus = 'lost';
            lossReason = 'mistakes';
            nextCurrentStreak = 0;
          }
        }

        const nextHistory = [
          ...game.history.slice(0, game.historyIndex + 1),
          { userGrid: cloneGrid(nextGrid), notes: cloneNotes(nextNotes) },
        ];

        const updatedGame: ActiveGameState = {
          ...game,
          userGrid: nextGrid,
          notes: nextNotes,
          mistakes: nextMistakes,
          score: nextScore,
          status: nextStatus,
          lossReason,
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
        };

        if (isCorrect && isPuzzleSolved(nextGrid, game.solution)) {
          soundEngine.playVictory();
          const { nextData, summary } = handleCompleteVictory(prev, updatedGame);
          setVictorySummary(summary);
          setHintFeedback(null);
          return nextData;
        }

        if (isCorrect) {
          // Check if all occurrences of this digit are now correctly placed
          let placedCorrectly = 0;
          for (let r = 0; r < game.size; r++) {
            for (let c = 0; c < game.size; c++) {
              if (nextGrid[r][c] === num && game.solution[r][c] === num) placedCorrectly++;
            }
          }
          if (placedCorrectly === game.size) {
            soundEngine.playDigitComplete();
            setCelebratingDigit(num);
            window.setTimeout(() => setCelebratingDigit(null), 500);
          } else {
            soundEngine.playCorrectEntry();
          }
        }

        return {
          ...prev,
          activeGame: updatedGame,
          stats: {
            ...prev.stats,
            totalMistakes: nextTotalMistakes,
            currentStreak: nextCurrentStreak,
          },
        };
      });
    },
    [handleCompleteVictory]
  );

  const handleEraseCell = useCallback((row: number, col: number) => {
    setData((prev) => {
      const game = prev.activeGame;
      if (!game || game.status !== 'playing') return prev;
      if (game.initialPuzzle[row][col] !== 0) return prev;
      if (game.userGrid[row][col] === 0 && game.notes[row][col].length === 0) return prev;

      soundEngine.playErase();
      const nextGrid = cloneGrid(game.userGrid);
      const nextNotes = cloneNotes(game.notes);
      nextGrid[row][col] = 0;
      nextNotes[row][col] = [];

      const nextHistory = [
        ...game.history.slice(0, game.historyIndex + 1),
        { userGrid: cloneGrid(nextGrid), notes: cloneNotes(nextNotes) },
      ];
      return {
        ...prev,
        activeGame: {
          ...game,
          userGrid: nextGrid,
          notes: nextNotes,
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
        },
      };
    });
  }, []);

  const handleUndo = useCallback(() => {
    setData((prev) => {
      const game = prev.activeGame;
      if (!game || game.status !== 'playing' || game.historyIndex <= 0) return prev;
      soundEngine.playClick();
      const nextIndex = game.historyIndex - 1;
      const entry = game.history[nextIndex];
      return {
        ...prev,
        activeGame: {
          ...game,
          userGrid: cloneGrid(entry.userGrid),
          notes: cloneNotes(entry.notes),
          historyIndex: nextIndex,
        },
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setData((prev) => {
      const game = prev.activeGame;
      if (!game || game.status !== 'playing' || game.historyIndex >= game.history.length - 1) {
        return prev;
      }
      soundEngine.playClick();
      const nextIndex = game.historyIndex + 1;
      const entry = game.history[nextIndex];
      return {
        ...prev,
        activeGame: {
          ...game,
          userGrid: cloneGrid(entry.userGrid),
          notes: cloneNotes(entry.notes),
          historyIndex: nextIndex,
        },
      };
    });
  }, []);

  const handleHint = useCallback(
    (selectedCell: { row: number; col: number } | null) => {
      setData((prev) => {
        const game = prev.activeGame;
        if (!game || game.status !== 'playing') return prev;
        if (game.hintsUsed >= game.maxHints) return prev;

        const hint = getSmartHint(
          game.userGrid,
          game.solution,
          game.initialPuzzle,
          selectedCell,
          {
            size: game.size,
            boxRows: game.boxRows,
            boxCols: game.boxCols,
            cages: game.cages,
          }
        );
        if (!hint) return prev;

        const nextGrid = cloneGrid(game.userGrid);
        const nextNotes = cloneNotes(game.notes);
        nextGrid[hint.row][hint.col] = hint.value;
        nextNotes[hint.row][hint.col] = [];

        if (prev.settings.autoRemoveNotes) {
          for (let i = 0; i < game.size; i++) {
            nextNotes[hint.row][i] = nextNotes[hint.row][i].filter((n) => n !== hint.value);
            nextNotes[i][hint.col] = nextNotes[i][hint.col].filter((n) => n !== hint.value);
          }
          const br = Math.floor(hint.row / game.boxRows) * game.boxRows;
          const bc = Math.floor(hint.col / game.boxCols) * game.boxCols;
          for (let r = br; r < br + game.boxRows; r++) {
            for (let c = bc; c < bc + game.boxCols; c++) {
              nextNotes[r][c] = nextNotes[r][c].filter((n) => n !== hint.value);
            }
          }
        }

        const animKey = ++animCounterRef.current;
        setLastAnimatedCell({ row: hint.row, col: hint.col, type: 'pop', key: animKey });
        setHintFeedback(hint);

        const nextHistory = [
          ...game.history.slice(0, game.historyIndex + 1),
          { userGrid: cloneGrid(nextGrid), notes: cloneNotes(nextNotes) },
        ];

        const updatedGame: ActiveGameState = {
          ...game,
          userGrid: nextGrid,
          notes: nextNotes,
          hintsUsed: game.hintsUsed + 1,
          score: Math.max(0, game.score - 200),
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
        };

        const nextStats = {
          ...prev.stats,
          totalHintsUsed: prev.stats.totalHintsUsed + 1,
        };

        if (isPuzzleSolved(nextGrid, game.solution)) {
          soundEngine.playVictory();
          const { nextData, summary } = handleCompleteVictory(
            { ...prev, stats: nextStats },
            updatedGame
          );
          setVictorySummary(summary);
          return nextData;
        }

        soundEngine.playHint();
        return {
          ...prev,
          activeGame: updatedGame,
          stats: nextStats,
        };
      });
    },
    [handleCompleteVictory]
  );

  const handleTogglePause = useCallback(() => {
    soundEngine.playClick();
    setData((prev) => {
      const game = prev.activeGame;
      if (!game || (game.status !== 'playing' && game.status !== 'paused')) return prev;
      return {
        ...prev,
        activeGame: {
          ...game,
          status: game.status === 'playing' ? 'paused' : 'playing',
        },
      };
    });
  }, []);

  const handleRestartPuzzle = useCallback(() => {
    soundEngine.playClick();
    setHintFeedback(null);
    setVictorySummary(null);
    setLastAnimatedCell(null);
    setCelebratingDigit(null);
    setData((prev) => {
      const game = prev.activeGame;
      if (!game) return prev;
      const freshGrid = cloneGrid(game.initialPuzzle);
      const freshNotes = createEmptyNotes(game.size);
      return {
        ...prev,
        activeGame: {
          ...game,
          userGrid: freshGrid,
          notes: freshNotes,
          elapsedSeconds: 0,
          timeRemainingSeconds: game.timeAttackLimitSeconds,
          mistakes: 0,
          hintsUsed: 0,
          score: 0,
          status: 'playing',
          lossReason: undefined,
          rewardClaimed: false,
          history: [{ userGrid: cloneGrid(freshGrid), notes: cloneNotes(freshNotes) }],
          historyIndex: 0,
        },
      };
    });
  }, []);

  const handleSecondChance = useCallback(() => {
    soundEngine.playClick();
    setData((prev) => {
      const game = prev.activeGame;
      if (!game || game.status !== 'lost' || game.lossReason === 'timeout' || prev.coins < 20) {
        return prev;
      }
      const cleanedGrid = cloneGrid(game.userGrid);
      for (let r = 0; r < game.size; r++) {
        for (let c = 0; c < game.size; c++) {
          if (
            game.initialPuzzle[r][c] === 0 &&
            cleanedGrid[r][c] !== 0 &&
            cleanedGrid[r][c] !== game.solution[r][c]
          ) {
            cleanedGrid[r][c] = 0;
          }
        }
      }
      const nextMistakes = Math.max(0, prev.settings.mistakeLimit - 1);
      return {
        ...prev,
        coins: prev.coins - 20,
        activeGame: {
          ...game,
          userGrid: cleanedGrid,
          mistakes: nextMistakes,
          status: 'playing',
          lossReason: undefined,
        },
      };
    });
  }, []);

  const handleClaimLoginReward = useCallback(() => {
    setData((prev) => {
      const today = getTodayDateString();
      if (prev.loginRewards.lastClaimDate === today) return prev;
      const yesterday = getYesterdayDateString(today);
      const isConsecutive = prev.loginRewards.lastClaimDate === yesterday;
      const nextDay = isConsecutive ? (prev.loginRewards.consecutiveDays % 7) + 1 : 1;
      const claimedDaysInCycle =
        nextDay === 1 ? [1] : Array.from(new Set([...prev.loginRewards.claimedDaysInCycle, nextDay]));
      const rewardCoins = LOGIN_REWARD_DAYS[nextDay - 1]?.coins || 20;

      soundEngine.playReward();
      showToast(`Day ${nextDay} Login Reward claimed: +${rewardCoins} coins!`);

      return {
        ...prev,
        coins: prev.coins + rewardCoins,
        stats: {
          ...prev.stats,
          totalCoinsEarned: prev.stats.totalCoinsEarned + rewardCoins,
        },
        loginRewards: {
          lastClaimDate: today,
          consecutiveDays: nextDay,
          claimedDaysInCycle,
          totalClaims: prev.loginRewards.totalClaims + 1,
        },
      };
    });
  }, [showToast]);

  const handleSelectOrUnlockTheme = useCallback((themeId: ThemeId) => {
    setData((prev) => {
      if (prev.unlockedThemes.includes(themeId)) {
        soundEngine.playClick();
        return { ...prev, activeTheme: themeId };
      }
      const price = THEMES[themeId].price;
      if (prev.coins < price) return prev;
      soundEngine.playReward();
      showToast(`Unlocked & applied ${THEMES[themeId].name}!`);
      return {
        ...prev,
        coins: prev.coins - price,
        unlockedThemes: [...prev.unlockedThemes, themeId],
        activeTheme: themeId,
      };
    });
  }, [showToast]);

  const handleUpdateSettings = useCallback((patch: Partial<SettingsState>) => {
    soundEngine.playClick();
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleUpdateProfile = useCallback(
    (patch: { name?: string; avatarId?: string }) => {
      soundEngine.playClick();
      setData((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    []
  );

  const handleResetAllData = useCallback(() => {
    soundEngine.playErase();
    const fresh = clearPersistedData();
    setData(fresh);
    setVictorySummary(null);
    setHintFeedback(null);
    setHistoryStack(['home']);
    setScreen('home');
    showToast('All local progress has been reset.');
  }, [showToast]);

  const hasActiveGame = Boolean(
    data.activeGame &&
      (data.activeGame.status === 'playing' || data.activeGame.status === 'paused')
  );

  const rootFlags = `${data.settings.reducedMotion ? 'reduced-motion' : ''} ${
    data.settings.highContrast ? 'high-contrast' : ''
  }`;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${activeTheme.classes.appBg} ${rootFlags}`}
    >
      {showSplash && <SplashScreen onDismiss={() => setShowSplash(false)} />}

      {/* Achievement / Reward Toast */}
      {toastMsg && (
        <div
          role="status"
          className="animate-toast-in fixed top-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#FFC857]/40 bg-[#071426]/95 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FFC857] shadow-xl backdrop-blur-md whitespace-nowrap"
        >
          <Award className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Non-blocking Puzzle Generation Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#071426]/80 backdrop-blur-xs">
          <Loader2 className="h-8 w-8 animate-spin text-[#00D9FF]" />
          <p className="mt-3 text-sm font-semibold text-[#F4F7FF]">{generatingLabel}</p>
        </div>
      )}

      <TopBar
        screen={screen}
        onNavigate={(t) => navigate(t)}
        onBack={handleBack}
        coins={data.coins}
        soundEnabled={data.settings.soundEnabled}
        onToggleSound={() =>
          handleUpdateSettings({ soundEnabled: !data.settings.soundEnabled })
        }
        theme={activeTheme}
        hasActiveGame={hasActiveGame}
      />

      <div className="flex-1">
        {screen === 'home' && (
          <HomeView
            theme={activeTheme}
            data={data}
            daily={data.daily}
            loginRewards={data.loginRewards}
            canClaimLoginReward={canClaimLoginReward}
            todayCompleted={todayCompleted}
            activeGame={data.activeGame}
            onNavigate={(t) => navigate(t)}
            onContinueGame={handleContinueGame}
            onStartDaily={() =>
              launchPuzzle({ mode: 'daily', difficulty: todayDifficulty, isDaily: true })
            }
          />
        )}

        {screen === 'levels' && (
          <LevelsView
            theme={activeTheme}
            stats={data.stats}
            onSelectDifficulty={(difficulty) =>
              launchPuzzle({ mode: 'classic', difficulty })
            }
          />
        )}

        {screen === 'modes' && (
          <SpecialModesView
            theme={activeTheme}
            stats={data.stats}
            onLaunchMode={(mode, difficulty) => launchPuzzle({ mode, difficulty })}
            onOpenTimeAttack={() => navigate('time-attack')}
            onOpenClassicLevels={() => navigate('levels')}
          />
        )}

        {screen === 'adventure' && (
          <AdventureView
            theme={activeTheme}
            adventure={data.adventure}
            onStartLevel={(level) => {
              const cfg = getAdventureLevelConfig(level);
              launchPuzzle({
                mode: 'adventure',
                difficulty: cfg.difficulty,
                adventureLevel: level,
              });
            }}
          />
        )}

        {screen === 'time-attack' && (
          <TimeAttackView
            theme={activeTheme}
            stats={data.stats}
            onStartTimeAttack={(limitSeconds, difficulty) =>
              launchPuzzle({
                mode: 'time-attack',
                difficulty,
                timeAttackLimitSeconds: limitSeconds,
              })
            }
          />
        )}

        {screen === 'daily' && (
          <DailyView
            theme={activeTheme}
            daily={data.daily}
            todayDate={todayDate}
            todayDifficulty={todayDifficulty}
            todayCompleted={todayCompleted}
            onStartDaily={() =>
              launchPuzzle({ mode: 'daily', difficulty: todayDifficulty, isDaily: true })
            }
          />
        )}

        {screen === 'rewards' && (
          <DailyRewardsView
            theme={activeTheme}
            loginRewards={data.loginRewards}
            canClaimToday={canClaimLoginReward}
            onClaimReward={handleClaimLoginReward}
          />
        )}

        {screen === 'achievements' && (
          <AchievementsView theme={activeTheme} data={data} />
        )}

        {screen === 'store' && (
          <ThemeStoreView
            theme={activeTheme}
            activeThemeId={data.activeTheme}
            unlockedThemes={data.unlockedThemes}
            coins={data.coins}
            onSelectOrUnlockTheme={handleSelectOrUnlockTheme}
          />
        )}

        {screen === 'stats' && <StatsView theme={activeTheme} data={data} />}

        {screen === 'profile' && (
          <ProfileView
            theme={activeTheme}
            data={data}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {screen === 'tutorial' && (
          <TutorialView
            theme={activeTheme}
            onComplete={() => {
              handleUpdateSettings({ tutorialCompleted: true });
              showToast('Tutorial completed!');
              navigate('home');
            }}
            onSkip={() => navigate('home')}
          />
        )}

        {screen === 'settings' && (
          <SettingsView
            theme={activeTheme}
            activeThemeId={data.activeTheme}
            unlockedThemes={data.unlockedThemes}
            settings={data.settings}
            onSelectTheme={handleSelectOrUnlockTheme}
            onUpdateSettings={handleUpdateSettings}
            onNavigate={(t) => navigate(t)}
            onResetAllData={handleResetAllData}
          />
        )}

        {screen === 'about' && <AboutView theme={activeTheme} />}

        {screen === 'game' && data.activeGame && (
          <GameView
            game={data.activeGame}
            theme={activeTheme}
            settings={data.settings}
            playerName={data.profile.name}
            coins={data.coins}
            victorySummary={victorySummary}
            hintFeedback={hintFeedback}
            lastAnimatedCell={lastAnimatedCell}
            celebratingDigit={celebratingDigit}
            onEnterNumber={handleEnterNumber}
            onEraseCell={handleEraseCell}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onHint={handleHint}
            onDismissHint={() => setHintFeedback(null)}
            onTogglePause={handleTogglePause}
            onRestart={handleRestartPuzzle}
            onSecondChance={handleSecondChance}
            onNextPuzzle={() => {
              const cur = data.activeGame;
              if (!cur) return navigate('home');
              if (cur.adventureLevel && cur.adventureLevel < 100) {
                const nextLvl = cur.adventureLevel + 1;
                const cfg = getAdventureLevelConfig(nextLvl);
                launchPuzzle({
                  mode: 'adventure',
                  difficulty: cfg.difficulty,
                  adventureLevel: nextLvl,
                });
              } else if (cur.isDaily) {
                navigate('levels');
              } else {
                launchPuzzle({
                  mode: cur.mode,
                  difficulty: cur.difficulty,
                  timeAttackLimitSeconds: cur.timeAttackLimitSeconds,
                });
              }
            }}
            onReturnHome={() => navigate('home')}
          />
        )}
      </div>

      {screen !== 'game' && (
        <footer
          className={`hidden md:block border-t py-4 text-center text-xs ${activeTheme.classes.border} ${activeTheme.classes.textMuted}`}
        >
          GridNova Sudoku v2.0.0 · NovaPixel Games
        </footer>
      )}
    </div>
  );
}
