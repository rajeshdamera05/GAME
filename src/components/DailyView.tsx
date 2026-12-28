import React from 'react';
import { Award, Calendar, CheckCircle2, Coins, Flame, Play } from 'lucide-react';
import { DailyChallengeState, Difficulty } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { DIFFICULTY_META } from '../engine/sudoku';

interface DailyViewProps {
  theme: ThemeConfig;
  daily: DailyChallengeState;
  todayDate: string;
  todayDifficulty: Difficulty;
  todayCompleted: boolean;
  onStartDaily: () => void;
}

export const DailyView: React.FC<DailyViewProps> = ({
  theme,
  daily,
  todayDate,
  todayDifficulty,
  todayCompleted,
  onStartDaily,
}) => {
  const c = theme.classes;

  const recentDays: Array<{ date: string; dayNum: string; label: string; done: boolean }> = [];
  const [yy, mm, dd] = todayDate.split('-').map(Number);
  for (let offset = 13; offset >= 0; offset--) {
    const dt = new Date(yy, mm - 1, dd);
    dt.setDate(dt.getDate() - offset);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    recentDays.push({
      date: dateStr,
      dayNum: String(dt.getDate()),
      label: dt.toLocaleDateString(undefined, { weekday: 'short' }),
      done: daily.completedDates.includes(dateStr),
    });
  }

  const streakProgress = Math.min(7, daily.dailyStreak);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div>
        <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
          Daily Challenge
        </h1>
        <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
          One deterministic grid every day. Complete 7 consecutive days to unlock the Daily Champion badge.
        </p>
      </div>

      <div className={`rounded-3xl p-6 sm:p-7 ${c.surface}`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className={`flex items-center gap-2 text-xs font-semibold ${c.accentText}`}>
              <Calendar className="h-4 w-4" />
              <span className="font-mono-num">{todayDate}</span>
              <span>·</span>
              <span>{DIFFICULTY_META[todayDifficulty].label}</span>
            </div>
            <h2 className={`font-display text-2xl font-bold ${c.textPrimary}`}>
              {todayCompleted ? 'Today’s Challenge Completed' : 'Today’s Grid Is Ready'}
            </h2>
            <p className={`text-sm ${c.textSecondary}`}>
              {todayCompleted
                ? 'You already claimed today’s +50 bonus coins. Replay anytime for practice.'
                : 'Earn +50 bonus coins on completion (one daily reward per calendar date).'}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartDaily}
            className={`inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold transition-colors cursor-pointer ${
              todayCompleted
                ? `${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`
                : `${c.accentBg} ${c.accentBgHover}`
            }`}
          >
            {todayCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Replay Today’s Grid</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Play Daily Puzzle</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className={`rounded-2xl p-6 ${c.surface}`}>
          <h3 className={`font-display text-lg font-bold ${c.textPrimary}`}>Daily Streak</h3>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className={`rounded-xl p-4 ${c.surfaceSubtle}`}>
              <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
                <Flame className="h-4 w-4 text-amber-400" />
                <span>Current Streak</span>
              </div>
              <p className={`mt-1 font-mono-num text-3xl font-bold ${c.textPrimary}`}>
                {daily.dailyStreak} <span className="text-sm font-normal">days</span>
              </p>
            </div>
            <div className={`rounded-xl p-4 ${c.surfaceSubtle}`}>
              <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
                <Coins className="h-4 w-4 text-[#00D9FF]" />
                <span>Best Streak</span>
              </div>
              <p className={`mt-1 font-mono-num text-3xl font-bold ${c.textPrimary}`}>
                {daily.longestDailyStreak} <span className="text-sm font-normal">days</span>
              </p>
            </div>
          </div>
        </div>

        <div className={`rounded-2xl p-6 ${c.surface}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className={`font-display text-lg font-bold ${c.textPrimary}`}>
                7-Day Streak Master
              </h3>
              <p className={`mt-1 text-xs ${c.textMuted}`}>
                {daily.sevenDayBadgeUnlocked
                  ? 'Unlocked for 7 consecutive daily victories!'
                  : `${streakProgress}/7 consecutive daily challenges completed`}
              </p>
            </div>
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                daily.sevenDayBadgeUnlocked
                  ? 'bg-[#FFC857]/20 text-[#FFC857] border border-[#FFC857]/40'
                  : `${c.surfaceSubtle} ${c.textMuted}`
              }`}
            >
              <Award className="h-6 w-6" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((daySlot) => {
              const filled = daily.sevenDayBadgeUnlocked || streakProgress >= daySlot;
              return (
                <div
                  key={daySlot}
                  className={`flex items-center justify-center rounded-lg py-2 font-mono-num text-xs font-bold ${
                    filled ? c.accentBg : `${c.surfaceSubtle} ${c.textMuted}`
                  }`}
                >
                  D{daySlot}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`rounded-2xl p-6 ${c.surface}`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className={`font-display text-lg font-bold ${c.textPrimary}`}>Last 14 Days</h3>
          <span className={`font-mono-num text-xs ${c.textMuted}`}>
            Total daily wins: {daily.completedDates.length}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {recentDays.map((item) => {
            const isToday = item.date === todayDate;
            return (
              <div
                key={item.date}
                className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-1 text-center ${
                  item.done
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                    : isToday
                    ? `${c.surfaceSubtle} border ${c.accentBorder} ${c.textPrimary}`
                    : `${c.surfaceSubtle} ${c.textMuted}`
                }`}
              >
                <span className="text-[10px]">{item.label}</span>
                <span className="mt-0.5 font-mono-num text-sm font-bold">{item.dayNum}</span>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
};
