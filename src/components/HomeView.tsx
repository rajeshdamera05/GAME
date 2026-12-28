import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Coins,
  Compass,
  Flame,
  Gift,
  Grid3X3,
  Palette,
  Play,
  RotateCcw,
  Settings,
  Timer,
  Trophy,
} from 'lucide-react';
import {
  ActiveGameState,
  DailyChallengeState,
  LoginRewardsState,
  PersistedData,
  ScreenView,
} from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { DIFFICULTY_META, MODE_META, formatTime } from '../engine/sudoku';
import { getRankTitle, getXpProgress } from '../engine/progression';
import { GridNovaLogo, PlayerAvatar } from './GridNovaLogo';

interface HomeViewProps {
  theme: ThemeConfig;
  data: PersistedData;
  daily: DailyChallengeState;
  loginRewards: LoginRewardsState;
  canClaimLoginReward: boolean;
  todayCompleted: boolean;
  activeGame: ActiveGameState | null;
  onNavigate: (screen: ScreenView) => void;
  onContinueGame: () => void;
  onStartDaily: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  theme,
  data,
  daily,
  canClaimLoginReward,
  todayCompleted,
  activeGame,
  onNavigate,
  onContinueGame,
  onStartDaily,
}) => {
  const c = theme.classes;
  const xpInfo = getXpProgress(data.profile.xp);
  const rank = getRankTitle(xpInfo.level);
  const hasResumable =
    activeGame !== null &&
    (activeGame.status === 'playing' || activeGame.status === 'paused');

  let activeProgress = 0;
  if (hasResumable && activeGame) {
    let filled = 0;
    let totalEmpty = 0;
    for (let r = 0; r < activeGame.size; r++) {
      for (let col = 0; col < activeGame.size; col++) {
        if (activeGame.initialPuzzle[r][col] === 0) {
          totalEmpty++;
          if (activeGame.userGrid[r][col] !== 0) filled++;
        }
      }
    }
    activeProgress = totalEmpty > 0 ? Math.round((filled / totalEmpty) * 100) : 0;
  }

  const adventureSolved = Object.keys(data.adventure.levelStars).length;
  const unlockedAchCount = data.achievements.length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 pb-24 md:pb-10 space-y-6">
      {/* Hero Banner & Player Summary */}
      <section className={`rounded-3xl p-5 sm:p-7 ${c.surface}`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand Lockup */}
          <div className="flex items-center gap-4">
            <GridNovaLogo size={68} animated />
            <div>
              <p className={`text-xs font-semibold tracking-wide ${c.accentText}`}>
                Welcome back, {data.profile.name}
              </p>
              <h1
                className={`font-display text-3xl sm:text-4xl font-extrabold tracking-tight ${c.textPrimary}`}
                style={{ textWrap: 'balance' }}
              >
                GridNova Sudoku
              </h1>
              <p className={`mt-0.5 text-sm sm:text-base font-medium ${c.textSecondary}`}>
                Train Your Mind. Master Every Grid.
              </p>
            </div>
          </div>

          {/* Player Avatar, Level & XP Bar */}
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className={`flex w-full lg:w-[340px] items-center gap-3.5 rounded-2xl p-3.5 text-left transition-colors cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover}`}
          >
            <PlayerAvatar avatarId={data.profile.avatarId} size={48} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className={`truncate text-sm font-bold ${c.textPrimary}`}>
                  Level {xpInfo.level} · {rank}
                </span>
                <span className={`font-mono-num text-[11px] font-semibold ${c.accentText}`}>
                  {xpInfo.percent}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-500/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#287BFF] via-[#00D9FF] to-[#FFC857] transition-all duration-300"
                  style={{ width: `${xpInfo.percent}%` }}
                />
              </div>
              <div className={`mt-1 flex items-center justify-between text-[11px] font-mono-num ${c.textMuted}`}>
                <span>
                  {xpInfo.isMax
                    ? 'Max Level'
                    : `${xpInfo.currentLevelXp} / ${xpInfo.nextLevelXp} XP`}
                </span>
                <span>Tap for Profile</span>
              </div>
            </div>
          </button>
        </div>

        {/* Clean Unboxed Stats Strip */}
        <div className={`mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-4 ${c.border}`}>
          <div>
            <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
              <Coins className="h-3.5 w-3.5 text-[#FFC857]" />
              <span>Coins</span>
            </div>
            <p className={`mt-1 font-mono-num text-xl sm:text-2xl font-bold ${c.textPrimary}`}>
              {data.coins.toLocaleString()}
            </p>
          </div>
          <div>
            <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>Win Streak</span>
            </div>
            <p className={`mt-1 font-mono-num text-xl sm:text-2xl font-bold ${c.textPrimary}`}>
              {data.stats.currentStreak}
            </p>
          </div>
          <div>
            <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
              <Trophy className="h-3.5 w-3.5 text-[#00D9FF]" />
              <span>Solved</span>
            </div>
            <p className={`mt-1 font-mono-num text-xl sm:text-2xl font-bold ${c.textPrimary}`}>
              {data.stats.gamesCompleted}
            </p>
          </div>
          <div>
            <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
              <Calendar className="h-3.5 w-3.5 text-emerald-400" />
              <span>Daily Status</span>
            </div>
            <p className={`mt-1 text-sm sm:text-base font-bold ${todayCompleted ? 'text-emerald-400' : c.textPrimary}`}>
              {todayCompleted ? `Done · ${daily.dailyStreak}d` : `Ready · ${daily.dailyStreak}d`}
            </p>
          </div>
        </div>
      </section>

      {/* Most Prominent Continue Game CTA when an unfinished puzzle exists */}
      {hasResumable && activeGame && (
        <button
          type="button"
          onClick={onContinueGame}
          className="group flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#287BFF] to-[#009EE2] px-5 py-5 text-left text-white shadow-lg shadow-blue-950/35 transition-transform duration-150 active:scale-[0.99] cursor-pointer"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <RotateCcw className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-lg sm:text-xl font-extrabold leading-tight">
                Continue Game
              </div>
              <div className="mt-1 truncate text-xs sm:text-sm font-mono-num text-white/90">
                {activeGame.adventureLevel
                  ? `Adventure L${activeGame.adventureLevel}`
                  : MODE_META[activeGame.mode].label}
                {' · '}
                {DIFFICULTY_META[activeGame.difficulty].label}
                {' · '}
                {activeProgress}%
                {' · '}
                {activeGame.timeRemainingSeconds !== undefined
                  ? `${formatTime(activeGame.timeRemainingSeconds)} left`
                  : formatTime(activeGame.elapsedSeconds)}
              </div>
            </div>
          </div>
          <ChevronRight className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>
      )}

      {/* Primary Action Grid */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Classic Sudoku */}
        <button
          type="button"
          onClick={() => onNavigate('levels')}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-all cursor-pointer ${
            hasResumable
              ? `${c.surface} ${c.surfaceHover}`
              : `${c.accentBg} ${c.accentBgHover}`
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${hasResumable ? c.surfaceSubtle : 'bg-white/15'}`}>
              <Play className="h-5 w-5 fill-current" />
            </div>
            <div>
              <div className="font-display text-base sm:text-lg font-bold">Classic Sudoku</div>
              <div className={`text-xs ${hasResumable ? c.textMuted : 'opacity-85'}`}>
                9×9 · Easy to Expert
              </div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 opacity-75" />
        </button>

        {/* Adventure Mode */}
        <button
          type="button"
          onClick={() => onNavigate('adventure')}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-all cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
              <Compass className="h-5 w-5 text-[#00D9FF]" />
            </div>
            <div>
              <div className={`font-display text-base sm:text-lg font-bold ${c.textPrimary}`}>
                Adventure Mode
              </div>
              <div className={`text-xs font-mono-num ${c.textMuted}`}>
                5 Worlds · {adventureSolved}/100 levels
              </div>
            </div>
          </div>
          <ChevronRight className={`h-5 w-5 ${c.textMuted}`} />
        </button>

        {/* Daily Challenge */}
        <button
          type="button"
          onClick={() => (todayCompleted ? onNavigate('daily') : onStartDaily())}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-all cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
              {todayCompleted ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <Calendar className="h-5 w-5 text-[#FFC857]" />
              )}
            </div>
            <div>
              <div className={`font-display text-base sm:text-lg font-bold ${c.textPrimary}`}>
                Daily Challenge
              </div>
              <div className={`text-xs ${c.textMuted}`}>
                {todayCompleted ? 'Completed · View streak' : 'Today’s grid · +50 coins'}
              </div>
            </div>
          </div>
          <ChevronRight className={`h-5 w-5 ${c.textMuted}`} />
        </button>

        {/* Special Modes */}
        <button
          type="button"
          onClick={() => onNavigate('modes')}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-all cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
              <Grid3X3 className="h-5 w-5 text-[#8758FF]" />
            </div>
            <div>
              <div className={`font-display text-base sm:text-lg font-bold ${c.textPrimary}`}>
                Special Modes
              </div>
              <div className={`text-xs ${c.textMuted}`}>
                4×4, 6×6, Killer & 16×16
              </div>
            </div>
          </div>
          <ChevronRight className={`h-5 w-5 ${c.textMuted}`} />
        </button>

        {/* Achievements */}
        <button
          type="button"
          onClick={() => onNavigate('achievements')}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-all cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
              <Award className="h-5 w-5 text-[#FFC857]" />
            </div>
            <div>
              <div className={`font-display text-base sm:text-lg font-bold ${c.textPrimary}`}>
                Achievements
              </div>
              <div className={`text-xs font-mono-num ${c.textMuted}`}>
                {unlockedAchCount}/12 badges unlocked
              </div>
            </div>
          </div>
          <ChevronRight className={`h-5 w-5 ${c.textMuted}`} />
        </button>

        {/* Theme Store */}
        <button
          type="button"
          onClick={() => onNavigate('store')}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-all cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
              <Palette className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <div className={`font-display text-base sm:text-lg font-bold ${c.textPrimary}`}>
                Theme Store
              </div>
              <div className={`text-xs font-mono-num ${c.textMuted}`}>
                {data.unlockedThemes.length}/10 themes owned
              </div>
            </div>
          </div>
          <ChevronRight className={`h-5 w-5 ${c.textMuted}`} />
        </button>
      </section>

      {/* Secondary Quick Row: Time Attack, Login Rewards, Tutorial, Stats, Settings */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className={`flex items-center gap-3 rounded-2xl p-4 text-left transition-colors cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <Gift className={`h-5 w-5 shrink-0 ${canClaimLoginReward ? 'text-[#FFC857]' : c.accentText}`} />
          <div className="min-w-0">
            <div className={`truncate text-sm font-bold ${c.textPrimary}`}>Daily Gift</div>
            <div className={`truncate text-[11px] ${canClaimLoginReward ? 'text-[#FFC857] font-semibold' : c.textMuted}`}>
              {canClaimLoginReward ? 'Ready to claim' : 'View calendar'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('time-attack')}
          className={`flex items-center gap-3 rounded-2xl p-4 text-left transition-colors cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <Timer className="h-5 w-5 shrink-0 text-rose-400" />
          <div className="min-w-0">
            <div className={`truncate text-sm font-bold ${c.textPrimary}`}>Time Attack</div>
            <div className={`truncate text-[11px] ${c.textMuted}`}>5–30 min rush</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tutorial')}
          className={`flex items-center gap-3 rounded-2xl p-4 text-left transition-colors cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <BookOpen className="h-5 w-5 shrink-0 text-emerald-400" />
          <div className="min-w-0">
            <div className={`truncate text-sm font-bold ${c.textPrimary}`}>Tutorial</div>
            <div className={`truncate text-[11px] ${c.textMuted}`}>
              {data.settings.tutorialCompleted ? 'Replay lessons' : 'Learn Sudoku'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('stats')}
          className={`flex items-center gap-3 rounded-2xl p-4 text-left transition-colors cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <BarChart3 className={`h-5 w-5 shrink-0 ${c.accentText}`} />
          <div className="min-w-0">
            <div className={`truncate text-sm font-bold ${c.textPrimary}`}>Statistics</div>
            <div className={`truncate text-[11px] ${c.textMuted}`}>Charts & bests</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className={`col-span-2 sm:col-span-1 flex items-center gap-3 rounded-2xl p-4 text-left transition-colors cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <Settings className={`h-5 w-5 shrink-0 ${c.textSecondary}`} />
          <div className="min-w-0">
            <div className={`truncate text-sm font-bold ${c.textPrimary}`}>Settings</div>
            <div className={`truncate text-[11px] ${c.textMuted}`}>Audio & rules</div>
          </div>
        </button>
      </section>
    </main>
  );
};
