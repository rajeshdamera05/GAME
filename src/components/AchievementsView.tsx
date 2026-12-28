import React from 'react';
import { Award, CheckCircle2, Coins, Lock } from 'lucide-react';
import { PersistedData } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { ACHIEVEMENTS } from '../engine/progression';

interface AchievementsViewProps {
  theme: ThemeConfig;
  data: PersistedData;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({ theme, data }) => {
  const c = theme.classes;
  const unlockedMap = new Map(data.achievements.map((a) => [a.id, a.unlockedAt]));
  const unlockedCount = data.achievements.length;
  const pct = Math.round((unlockedCount / ACHIEVEMENTS.length) * 100);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
            Achievements
          </h1>
          <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
            Complete milestones across all modes to earn bonus coins and showcase your mastery.
          </p>
        </div>

        <div className={`min-w-[180px] rounded-2xl p-3.5 ${c.surface}`}>
          <div className="flex items-center justify-between text-xs font-mono-num">
            <span className={c.textMuted}>Progress</span>
            <span className={`font-bold ${c.accentText}`}>
              {unlockedCount}/{ACHIEVEMENTS.length} ({pct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-500/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#287BFF] via-[#00D9FF] to-[#FFC857] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((def) => {
          const unlockedAt = unlockedMap.get(def.id);
          const isUnlocked = unlockedAt !== undefined;
          const rawProgress = Math.min(def.goal, def.getProgress(data));
          const progressPct = isUnlocked
            ? 100
            : Math.round((rawProgress / Math.max(1, def.goal)) * 100);

          return (
            <div
              key={def.id}
              className={`flex flex-col justify-between rounded-2xl p-5 ${c.surface} ${
                isUnlocked ? 'ring-1 ring-[#FFC857]/45' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isUnlocked
                        ? 'bg-[#FFC857]/20 text-[#FFC857]'
                        : `${c.surfaceSubtle} ${c.textMuted}`
                    }`}
                  >
                    {isUnlocked ? (
                      <Award className="h-6 w-6" />
                    ) : (
                      <Lock className="h-5 w-5" />
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-num text-xs font-semibold text-[#FFC857]">
                    <Coins className="h-3.5 w-3.5" />
                    +{def.rewardCoins}
                  </span>
                </div>

                <h2 className={`mt-4 font-display text-base font-bold ${c.textPrimary}`}>
                  {def.title}
                </h2>
                <p className={`mt-1 text-xs leading-relaxed ${c.textSecondary}`}>
                  {def.description}
                </p>
              </div>

              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-mono-num">
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Unlocked {new Date(unlockedAt).toLocaleDateString()}
                    </span>
                  ) : (
                    <span className={c.textMuted}>
                      {rawProgress} / {def.goal}
                    </span>
                  )}
                  <span className={c.textMuted}>{progressPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-500/20">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isUnlocked
                        ? 'bg-[#FFC857]'
                        : 'bg-gradient-to-r from-[#287BFF] to-[#00D9FF]'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
};
