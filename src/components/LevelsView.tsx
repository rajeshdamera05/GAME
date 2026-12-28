import React from 'react';
import { CheckCircle2, Clock, Coins, Play } from 'lucide-react';
import { Difficulty, PlayerStats } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { DIFFICULTY_META, formatTime } from '../engine/sudoku';

interface LevelsViewProps {
  theme: ThemeConfig;
  stats: PlayerStats;
  onSelectDifficulty: (difficulty: Difficulty) => void;
}

const ORDERED_DIFFICULTIES: Difficulty[] = [
  Difficulty.EASY,
  Difficulty.MEDIUM,
  Difficulty.HARD,
  Difficulty.EXPERT,
];

const CLUE_LABELS: Record<Difficulty, string> = {
  [Difficulty.EASY]: '42–46 starting clues',
  [Difficulty.MEDIUM]: '34–38 starting clues',
  [Difficulty.HARD]: '28–31 starting clues',
  [Difficulty.EXPERT]: '23–26 starting clues',
};

export const LevelsView: React.FC<LevelsViewProps> = ({
  theme,
  stats,
  onSelectDifficulty,
}) => {
  const c = theme.classes;

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div>
        <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
          Classic 9×9 Sudoku
        </h1>
        <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
          Every puzzle is freshly generated and verified to have exactly one unique solution.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ORDERED_DIFFICULTIES.map((diff) => {
          const meta = DIFFICULTY_META[diff];
          const diffStats = stats.byDifficulty[diff];

          return (
            <div
              key={diff}
              className={`flex flex-col justify-between rounded-2xl p-6 ${c.surface}`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className={`font-display text-2xl font-bold ${c.textPrimary}`}>
                      {meta.label}
                    </h2>
                    <p className={`mt-1 text-xs font-medium ${c.textMuted}`}>
                      {CLUE_LABELS[diff]}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 font-mono-num text-sm font-semibold text-[#FFC857]">
                    <Coins className="h-4 w-4" />
                    <span>+{meta.baseCoins}</span>
                  </div>
                </div>

                <p className={`mt-3 text-sm leading-relaxed ${c.textSecondary}`}>
                  {meta.subtitle}
                </p>

                <div className={`mt-5 grid grid-cols-2 gap-3 border-t pt-4 ${c.border}`}>
                  <div>
                    <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Completed</span>
                    </div>
                    <p className={`mt-0.5 font-mono-num text-lg font-bold ${c.textPrimary}`}>
                      {diffStats.completed}
                    </p>
                  </div>
                  <div>
                    <div className={`flex items-center gap-1.5 text-xs ${c.textMuted}`}>
                      <Clock className="h-3.5 w-3.5 text-[#00D9FF]" />
                      <span>Best Time</span>
                    </div>
                    <p className={`mt-0.5 font-mono-num text-lg font-bold ${c.textPrimary}`}>
                      {diffStats.bestTimeSeconds !== null
                        ? formatTime(diffStats.bestTimeSeconds)
                        : '—'}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectDifficulty(diff)}
                className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start {meta.label} Puzzle</span>
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
};
