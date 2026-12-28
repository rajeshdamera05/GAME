import React from 'react';
import { Difficulty, GameMode, PersistedData } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { DIFFICULTY_META, MODE_META, formatTime } from '../engine/sudoku';
import { ACHIEVEMENTS } from '../engine/progression';

interface StatsViewProps {
  theme: ThemeConfig;
  data: PersistedData;
}

const ORDERED_DIFFICULTIES: Difficulty[] = [
  Difficulty.EASY,
  Difficulty.MEDIUM,
  Difficulty.HARD,
  Difficulty.EXPERT,
];

const ORDERED_MODES: GameMode[] = [
  'classic',
  'adventure',
  'daily',
  'mini',
  'six',
  'killer',
  'hex',
  'time-attack',
];

export const StatsView: React.FC<StatsViewProps> = ({ theme, data }) => {
  const c = theme.classes;
  const { stats, daily, adventure, achievements, profile } = data;

  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.gamesCompleted / stats.gamesPlayed) * 100)
      : 0;
  const avgTime =
    stats.gamesCompleted > 0
      ? Math.round(stats.totalTimeSeconds / stats.gamesCompleted)
      : null;

  let overallBestTime: number | null = null;
  for (const diff of ORDERED_DIFFICULTIES) {
    const bt = stats.byDifficulty[diff].bestTimeSeconds;
    if (bt !== null && (overallBestTime === null || bt < overallBestTime)) {
      overallBestTime = bt;
    }
  }

  const advCompleted = Object.keys(adventure.levelStars).length;
  const advPct = Math.round((advCompleted / 100) * 100);
  const achPct = Math.round((achievements.length / ACHIEVEMENTS.length) * 100);

  const maxDiffCompleted = Math.max(
    1,
    ...ORDERED_DIFFICULTIES.map((d) => stats.byDifficulty[d].completed)
  );

  const statItems = [
    { label: 'Total Played', value: String(stats.gamesPlayed) },
    { label: 'Completed', value: String(stats.gamesCompleted) },
    { label: 'Win Rate', value: `${winRate}%` },
    { label: 'Best Time', value: overallBestTime !== null ? formatTime(overallBestTime) : '—' },
    { label: 'Avg Time', value: avgTime !== null ? formatTime(avgTime) : '—' },
    { label: 'Mistakes', value: String(stats.totalMistakes) },
    { label: 'Hints Used', value: String(stats.totalHintsUsed) },
    { label: 'Win Streak', value: String(stats.currentStreak) },
    { label: 'Best Streak', value: String(stats.longestStreak) },
    { label: 'Daily Streak', value: `${daily.dailyStreak}d` },
    { label: 'Coins Earned', value: stats.totalCoinsEarned.toLocaleString() },
    { label: 'Total XP', value: profile.xp.toLocaleString() },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div>
        <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
          Statistics Dashboard
        </h1>
        <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
          All progress and performance charts are calculated locally on your device.
        </p>
      </div>

      {/* 12 Core Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {statItems.map((item) => (
          <div key={item.label} className={`rounded-2xl p-4 sm:p-5 ${c.surface}`}>
            <div className={`text-xs font-medium ${c.textMuted}`}>{item.label}</div>
            <div className={`mt-1.5 font-mono-num text-xl sm:text-2xl font-bold ${c.textPrimary}`}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Progress Trackers */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={`rounded-2xl p-5 sm:p-6 ${c.surface}`}>
          <div className="flex items-center justify-between text-sm">
            <span className={`font-bold ${c.textPrimary}`}>Adventure Progress</span>
            <span className={`font-mono-num font-bold ${c.accentText}`}>
              {advCompleted}/100 ({advPct}%)
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-500/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#287BFF] to-[#00D9FF] transition-all duration-300"
              style={{ width: `${advPct}%` }}
            />
          </div>
        </div>

        <div className={`rounded-2xl p-5 sm:p-6 ${c.surface}`}>
          <div className="flex items-center justify-between text-sm">
            <span className={`font-bold ${c.textPrimary}`}>Achievement Completion</span>
            <span className="font-mono-num font-bold text-[#FFC857]">
              {achievements.length}/{ACHIEVEMENTS.length} ({achPct}%)
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-500/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FFC857] to-amber-300 transition-all duration-300"
              style={{ width: `${achPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Difficulty & Mode Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className={`rounded-2xl p-6 ${c.surface}`}>
          <h2 className={`font-display text-lg font-bold ${c.textPrimary}`}>
            Performance by Difficulty
          </h2>
          <div className="mt-4 space-y-4">
            {ORDERED_DIFFICULTIES.map((diff) => {
              const meta = DIFFICULTY_META[diff];
              const dStats = stats.byDifficulty[diff];
              const barPct = Math.round((dStats.completed / maxDiffCompleted) * 100);
              return (
                <div key={diff}>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className={`font-semibold ${c.textPrimary}`}>{meta.label}</span>
                    <span className={`font-mono-num ${c.textMuted}`}>
                      {dStats.completed} won · Best:{' '}
                      <strong className={c.accentText}>
                        {dStats.bestTimeSeconds !== null ? formatTime(dStats.bestTimeSeconds) : '—'}
                      </strong>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-500/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#287BFF] to-[#00D9FF]"
                      style={{ width: `${dStats.completed > 0 ? Math.max(8, barPct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className={`rounded-2xl p-6 ${c.surface}`}>
          <h2 className={`font-display text-lg font-bold ${c.textPrimary}`}>
            Wins by Game Mode
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {ORDERED_MODES.map((m) => (
              <div key={m} className={`rounded-xl p-3.5 ${c.surfaceSubtle}`}>
                <div className={`text-xs ${c.textMuted}`}>{MODE_META[m].shortLabel}</div>
                <div className={`mt-1 font-mono-num text-xl font-bold ${c.textPrimary}`}>
                  {stats.modeCompletions[m] || 0}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
