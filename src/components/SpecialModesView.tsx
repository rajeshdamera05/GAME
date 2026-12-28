import React, { useState } from 'react';
import { Grid2X2, Grid3X3, LayoutGrid, Play, Sigma, Timer } from 'lucide-react';
import { Difficulty, GameMode, PlayerStats } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { DIFFICULTY_META } from '../engine/sudoku';

interface SpecialModesViewProps {
  theme: ThemeConfig;
  stats: PlayerStats;
  onLaunchMode: (mode: GameMode, difficulty: Difficulty) => void;
  onOpenTimeAttack: () => void;
  onOpenClassicLevels: () => void;
}

const MODE_CARDS: Array<{
  mode: GameMode;
  title: string;
  sizeLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  {
    mode: 'mini',
    title: 'Mini Sudoku',
    sizeLabel: '4×4 Grid · 2×2 Boxes',
    description: 'Fast, beginner-friendly puzzles ideal for quick warm-ups.',
    icon: Grid2X2,
    accent: 'text-[#00D9FF]',
  },
  {
    mode: 'six',
    title: '6×6 Sudoku',
    sizeLabel: '6×6 Grid · 2×3 Regions',
    description: 'Compact intermediate logic using digits 1–6 in rectangular boxes.',
    icon: LayoutGrid,
    accent: 'text-emerald-400',
  },
  {
    mode: 'killer',
    title: 'Killer Sudoku',
    sizeLabel: '9×9 Grid + Sum Cages',
    description: 'Classic rules combined with dotted cages that must add up to their target sum.',
    icon: Sigma,
    accent: 'text-[#FFC857]',
  },
  {
    mode: 'hex',
    title: '16×16 Sudoku',
    sizeLabel: '16×16 Grid · Zoomable',
    description: 'Deep logic challenge with digits 1–16, zoom controls, and smooth scrolling.',
    icon: Grid3X3,
    accent: 'text-[#8758FF]',
  },
];

export const SpecialModesView: React.FC<SpecialModesViewProps> = ({
  theme,
  stats,
  onLaunchMode,
  onOpenTimeAttack,
  onOpenClassicLevels,
}) => {
  const c = theme.classes;
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(
    Difficulty.MEDIUM
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
            Special Sudoku Modes
          </h1>
          <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
            Every mode runs its own dedicated generator, validator, and unique-solution check.
          </p>
        </div>

        {/* Difficulty Segmented Control */}
        <div className={`grid grid-cols-4 gap-1 rounded-xl p-1 ${c.surfaceSubtle}`}>
          {([Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD, Difficulty.EXPERT] as Difficulty[]).map(
            (diff) => {
              const active = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active ? c.accentBg : `${c.textSecondary} hover:opacity-100`
                  }`}
                >
                  {DIFFICULTY_META[diff].label}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Special Modes Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {MODE_CARDS.map((card) => {
          const Icon = card.icon;
          const completed = stats.modeCompletions[card.mode] || 0;
          return (
            <div
              key={card.mode}
              className={`flex flex-col justify-between rounded-2xl p-6 ${c.surface}`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${c.surfaceSubtle}`}>
                      <Icon className={`h-6 w-6 ${card.accent}`} />
                    </div>
                    <div>
                      <h2 className={`font-display text-xl font-bold ${c.textPrimary}`}>
                        {card.title}
                      </h2>
                      <p className={`text-xs font-medium ${c.textMuted}`}>
                        {card.sizeLabel}
                      </p>
                    </div>
                  </div>
                  <span className={`font-mono-num text-xs font-semibold ${c.textMuted}`}>
                    {completed} won
                  </span>
                </div>
                <p className={`mt-4 text-sm leading-relaxed ${c.textSecondary}`}>
                  {card.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onLaunchMode(card.mode, selectedDifficulty)}
                className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  Play {card.title} ({DIFFICULTY_META[selectedDifficulty].label})
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Classic 9x9 & Time Attack Links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={onOpenClassicLevels}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-colors cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
              <Grid3X3 className={`h-5 w-5 ${c.accentText}`} />
            </div>
            <div>
              <div className={`font-display text-base font-bold ${c.textPrimary}`}>
                Classic 9×9 Sudoku
              </div>
              <div className={`text-xs ${c.textMuted}`}>
                Browse Easy, Medium, Hard & Expert records
              </div>
            </div>
          </div>
          <Play className={`h-4 w-4 ${c.accentText}`} />
        </button>

        <button
          type="button"
          onClick={onOpenTimeAttack}
          className={`flex items-center justify-between rounded-2xl p-5 text-left transition-colors cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.surfaceSubtle}`}>
              <Timer className="h-5 w-5 text-rose-400" />
            </div>
            <div>
              <div className={`font-display text-base font-bold ${c.textPrimary}`}>
                Time Attack Mode
              </div>
              <div className={`text-xs ${c.textMuted}`}>
                Race 5, 10, 15, or 30 minute countdown clocks
              </div>
            </div>
          </div>
          <Play className="h-4 w-4 text-rose-400" />
        </button>
      </div>
    </main>
  );
};
