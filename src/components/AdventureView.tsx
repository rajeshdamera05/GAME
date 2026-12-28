import React, { useState } from 'react';
import { Award, Lock, Star } from 'lucide-react';
import { AdventureState } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { ADVENTURE_WORLDS, getAdventureLevelConfig } from '../engine/progression';

interface AdventureViewProps {
  theme: ThemeConfig;
  adventure: AdventureState;
  onStartLevel: (level: number) => void;
}

export const AdventureView: React.FC<AdventureViewProps> = ({
  theme,
  adventure,
  onStartLevel,
}) => {
  const c = theme.classes;
  const initialWorld = ADVENTURE_WORLDS.find(
    (w) =>
      adventure.unlockedLevel >= w.startLevel &&
      adventure.unlockedLevel <= w.endLevel
  ) || ADVENTURE_WORLDS[0];

  const [selectedWorldId, setSelectedWorldId] = useState<number>(initialWorld.id);
  const world =
    ADVENTURE_WORLDS.find((w) => w.id === selectedWorldId) || ADVENTURE_WORLDS[0];

  const totalStars = Object.values(adventure.levelStars).reduce<number>((a, b) => a + b, 0);
  const totalCompleted = Object.keys(adventure.levelStars).length;

  const worldLevels = Array.from(
    { length: world.endLevel - world.startLevel + 1 },
    (_, i) => world.startLevel + i
  );
  const worldCompletedCount = worldLevels.filter(
    (lvl) => adventure.levelStars[lvl] !== undefined
  ).length;
  const worldStars = worldLevels.reduce<number>(
    (acc, lvl) => acc + (adventure.levelStars[lvl] || 0),
    0
  );
  const worldComplete = worldCompletedCount === worldLevels.length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
            Adventure Mode
          </h1>
          <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
            Journey across 5 themed worlds and 100 uniquely solvable levels.
          </p>
        </div>
        <div className={`flex items-center gap-4 text-sm font-mono-num font-semibold ${c.textPrimary}`}>
          <span>{totalCompleted}/100 Levels</span>
          <span className="inline-flex items-center gap-1 text-[#FFC857]">
            <Star className="h-4 w-4 fill-current" />
            {totalStars}/300
          </span>
        </div>
      </div>

      {/* World Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {ADVENTURE_WORLDS.map((w) => {
          const isActive = w.id === world.id;
          const isUnlocked = adventure.unlockedLevel >= w.startLevel;
          const solved = Array.from(
            { length: w.endLevel - w.startLevel + 1 },
            (_, i) => w.startLevel + i
          ).filter((lvl) => adventure.levelStars[lvl] !== undefined).length;

          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWorldId(w.id)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer ${
                isActive
                  ? `${c.accentBg}`
                  : `${c.surface} ${c.surfaceHover} ${c.textSecondary}`
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                {!isUnlocked && <Lock className="h-3 w-3 opacity-70" />}
                <span>{w.name}</span>
              </div>
              <div className="mt-0.5 font-mono-num text-[11px] opacity-80 whitespace-nowrap">
                L{w.startLevel}–{w.endLevel} · {solved}/20
              </div>
            </button>
          );
        })}
      </div>

      {/* Active World Backdrop Banner */}
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${world.gradientFallback} min-h-[190px] sm:min-h-[220px] flex items-end`}
      >
        <img
          src={world.bgImage}
          alt={world.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />

        <div className="relative z-10 flex w-full flex-col gap-3 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7 text-white">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-300">
              World {world.id} of 5 · Levels {world.startLevel}–{world.endLevel}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
              {world.name}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-slate-200">{world.subtitle}</p>
          </div>

          <div className="flex items-center gap-4 font-mono-num text-sm font-semibold shrink-0">
            <span className="inline-flex items-center gap-1.5 text-[#FFC857]">
              <Star className="h-4 w-4 fill-current" />
              {worldStars}/60
            </span>
            {worldComplete ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <Award className="h-4 w-4" />
                World Cleared
              </span>
            ) : (
              <span className="text-slate-200">
                Reward: +{world.completionCoins} coins
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Interactive 20-Level Node Map */}
      <section className={`rounded-3xl p-5 sm:p-6 ${c.surface}`}>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 lg:grid-cols-10">
          {worldLevels.map((lvl) => {
            const cfg = getAdventureLevelConfig(lvl);
            const stars: number = adventure.levelStars[lvl] ?? 0;
            const unlocked = lvl <= adventure.unlockedLevel;
            const isCurrent = lvl === adventure.unlockedLevel && stars === 0;

            return (
              <button
                key={lvl}
                type="button"
                disabled={!unlocked}
                onClick={() => onStartLevel(lvl)}
                className={`relative flex min-h-[78px] flex-col items-center justify-center rounded-2xl p-2 transition-transform active:scale-95 ${
                  unlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-45'
                } ${
                  isCurrent
                    ? `ring-2 ring-[#FFC857] bg-gradient-to-br from-[#287BFF] to-[#00A8E8] text-white shadow-md`
                    : stars > 0
                    ? `${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`
                    : unlocked
                    ? `${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`
                    : `${c.surfaceSubtle} ${c.textMuted}`
                }`}
                aria-label={`Level ${lvl}${unlocked ? '' : ', locked'}${
                  stars > 0 ? `, ${stars} stars` : ''
                }`}
              >
                {unlocked ? (
                  <>
                    <span className="font-mono-num text-lg font-extrabold leading-none">
                      {lvl}
                    </span>
                    <div className="mt-2 flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-3 w-3 ${
                            s <= stars
                              ? 'fill-[#FFC857] text-[#FFC857]'
                              : isCurrent
                              ? 'text-white/35'
                              : 'text-slate-500/35'
                          }`}
                        />
                      ))}
                    </div>
                    {cfg.isBoss && (
                      <span
                        className={`mt-1 text-[9px] font-bold tracking-wide ${
                          isCurrent ? 'text-amber-200' : 'text-[#FFC857]'
                        }`}
                      >
                        Boss
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mb-1" />
                    <span className="font-mono-num text-xs font-semibold">{lvl}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
