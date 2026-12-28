import React, { useState } from 'react';
import { Play, Timer, Trophy } from 'lucide-react';
import { Difficulty, PlayerStats } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { DIFFICULTY_META, formatTime } from '../engine/sudoku';

interface TimeAttackViewProps {
  theme: ThemeConfig;
  stats: PlayerStats;
  onStartTimeAttack: (limitSeconds: number, difficulty: Difficulty) => void;
}

const DURATIONS = [
  { seconds: 300, label: '5 Minutes', subtitle: 'Sprint round — quick decisive logic' },
  { seconds: 600, label: '10 Minutes', subtitle: 'Balanced pace for sharp solvers' },
  { seconds: 900, label: '15 Minutes', subtitle: 'Steady endurance under clock pressure' },
  { seconds: 1800, label: '30 Minutes', subtitle: 'Marathon grid for Hard and Expert play' },
];

export const TimeAttackView: React.FC<TimeAttackViewProps> = ({
  theme,
  stats,
  onStartTimeAttack,
}) => {
  const c = theme.classes;
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
            Time Attack
          </h1>
          <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
            Solve a Classic 9×9 grid before the countdown hits zero. Regular modes stay untimed.
          </p>
        </div>

        <div className={`grid grid-cols-4 gap-1 rounded-xl p-1 ${c.surfaceSubtle}`}>
          {([Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD, Difficulty.EXPERT] as Difficulty[]).map(
            (diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  difficulty === diff ? c.accentBg : c.textSecondary
                }`}
              >
                {DIFFICULTY_META[diff].label}
              </button>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {DURATIONS.map((d) => {
          const rec = stats.timeAttack[d.seconds];
          return (
            <div
              key={d.seconds}
              className={`flex flex-col justify-between rounded-2xl p-6 ${c.surface}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
                      <Timer className="h-5 w-5 text-rose-400" />
                    </div>
                    <div>
                      <h2 className={`font-display text-2xl font-bold ${c.textPrimary}`}>
                        {d.label}
                      </h2>
                      <p className={`text-xs ${c.textMuted}`}>{d.subtitle}</p>
                    </div>
                  </div>
                </div>

                <div className={`mt-5 grid grid-cols-3 gap-3 border-t pt-4 font-mono-num ${c.border}`}>
                  <div>
                    <div className={`text-[11px] ${c.textMuted}`}>Won</div>
                    <div className={`mt-0.5 text-lg font-bold ${c.textPrimary}`}>
                      {rec?.completed || 0}
                    </div>
                  </div>
                  <div>
                    <div className={`text-[11px] ${c.textMuted}`}>Best Score</div>
                    <div className="mt-0.5 flex items-center gap-1 text-lg font-bold text-[#FFC857]">
                      <Trophy className="h-3.5 w-3.5" />
                      {rec?.bestScore || 0}
                    </div>
                  </div>
                  <div>
                    <div className={`text-[11px] ${c.textMuted}`}>Most Left</div>
                    <div className={`mt-0.5 text-lg font-bold ${c.accentText}`}>
                      {rec?.bestRemainingSeconds !== null && rec?.bestRemainingSeconds !== undefined
                        ? formatTime(rec.bestRemainingSeconds)
                        : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartTimeAttack(d.seconds, difficulty)}
                className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  Start {d.label} ({DIFFICULTY_META[difficulty].label})
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
};
