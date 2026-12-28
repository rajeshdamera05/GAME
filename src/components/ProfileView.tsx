import React, { useState } from 'react';
import { Check, Coins, Flame, Star, Trophy } from 'lucide-react';
import { PersistedData } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import {
  AVATAR_OPTIONS,
  RANK_MILESTONES,
  getFavoriteMode,
  getRankTitle,
  getXpProgress,
} from '../engine/progression';
import { MODE_META } from '../engine/sudoku';
import { PlayerAvatar } from './GridNovaLogo';

interface ProfileViewProps {
  theme: ThemeConfig;
  data: PersistedData;
  onUpdateProfile: (patch: { name?: string; avatarId?: string }) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  theme,
  data,
  onUpdateProfile,
}) => {
  const c = theme.classes;
  const [nameInput, setNameInput] = useState(data.profile.name);
  const [savedNotice, setSavedNotice] = useState(false);

  const xpInfo = getXpProgress(data.profile.xp);
  const rank = getRankTitle(xpInfo.level);
  const favoriteMode = getFavoriteMode(data);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 24);
    if (!cleaned) return;
    onUpdateProfile({ name: cleaned });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div>
        <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
          Player Profile
        </h1>
        <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
          Customize your identity, track your XP level, and view your career highlights.
        </p>
      </div>

      {/* Hero Profile Card */}
      <section className={`rounded-3xl p-6 ${c.surface}`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <PlayerAvatar avatarId={data.profile.avatarId} size={80} />
          <div className="flex-1 min-w-0">
            <h2 className={`font-display text-2xl font-extrabold truncate ${c.textPrimary}`}>
              {data.profile.name}
            </h2>
            <p className={`mt-0.5 text-sm font-semibold ${c.accentText}`}>
              Level {xpInfo.level} · {rank}
            </p>
            <div className="mt-3 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-slate-500/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#287BFF] via-[#00D9FF] to-[#FFC857] transition-all duration-300"
                style={{ width: `${xpInfo.percent}%` }}
              />
            </div>
            <p className={`mt-1.5 font-mono-num text-xs ${c.textMuted}`}>
              {data.profile.xp.toLocaleString()} total XP
              {xpInfo.isMax
                ? ' · Grandmaster reached'
                : ` · ${xpInfo.currentLevelXp}/${xpInfo.nextLevelXp} XP to Level ${xpInfo.level + 1}`}
            </p>
          </div>
        </div>

        {/* Career Summary Strip */}
        <div className={`mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-5 ${c.border}`}>
          <div>
            <div className={`flex items-center gap-1 text-xs ${c.textMuted}`}>
              <Trophy className="h-3.5 w-3.5 text-[#00D9FF]" />
              <span>Solved</span>
            </div>
            <div className={`mt-1 font-mono-num text-xl font-bold ${c.textPrimary}`}>
              {data.stats.gamesCompleted}
            </div>
          </div>
          <div>
            <div className={`flex items-center gap-1 text-xs ${c.textMuted}`}>
              <Star className="h-3.5 w-3.5 text-[#FFC857]" />
              <span>Total Stars</span>
            </div>
            <div className={`mt-1 font-mono-num text-xl font-bold ${c.textPrimary}`}>
              {data.stats.totalStarsEarned}
            </div>
          </div>
          <div>
            <div className={`flex items-center gap-1 text-xs ${c.textMuted}`}>
              <Coins className="h-3.5 w-3.5 text-[#FFC857]" />
              <span>Coins Earned</span>
            </div>
            <div className={`mt-1 font-mono-num text-xl font-bold ${c.textPrimary}`}>
              {data.stats.totalCoinsEarned.toLocaleString()}
            </div>
          </div>
          <div>
            <div className={`flex items-center gap-1 text-xs ${c.textMuted}`}>
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>Best Streak</span>
            </div>
            <div className={`mt-1 font-mono-num text-xl font-bold ${c.textPrimary}`}>
              {data.stats.longestStreak}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <div className={`text-xs ${c.textMuted}`}>Favorite Mode</div>
            <div className={`mt-1 text-sm font-bold ${c.accentText}`}>
              {MODE_META[favoriteMode].shortLabel}
            </div>
          </div>
        </div>
      </section>

      {/* Edit Name & Avatar */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className={`rounded-3xl p-6 ${c.surface}`}>
          <h3 className={`font-display text-lg font-bold ${c.textPrimary}`}>
            Player Name
          </h3>
          <form onSubmit={handleSaveName} className="mt-4 flex gap-2.5">
            <input
              type="text"
              value={nameInput}
              maxLength={24}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter display name"
              className={`h-11 flex-1 rounded-xl border px-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#00D9FF] ${c.surfaceSubtle} ${c.textPrimary} ${c.border}`}
            />
            <button
              type="submit"
              className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-5 text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
            >
              {savedNotice ? <Check className="h-4 w-4" /> : null}
              <span>{savedNotice ? 'Saved' : 'Save'}</span>
            </button>
          </form>
        </section>

        <section className={`rounded-3xl p-6 ${c.surface}`}>
          <h3 className={`font-display text-lg font-bold ${c.textPrimary}`}>
            Select Avatar
          </h3>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {AVATAR_OPTIONS.map((opt) => {
              const selected = data.profile.avatarId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateProfile({ avatarId: opt.id })}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl p-2.5 transition-all cursor-pointer ${
                    selected
                      ? `ring-2 ${c.accentBorder} ${c.surfaceSubtle}`
                      : `${c.surfaceSubtle} hover:opacity-90`
                  }`}
                >
                  <PlayerAvatar avatarId={opt.id} size={42} />
                  <span className={`text-[10px] font-medium truncate max-w-full ${c.textSecondary}`}>
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Rank Ladder */}
      <section className={`rounded-3xl p-6 ${c.surface}`}>
        <h3 className={`font-display text-lg font-bold ${c.textPrimary}`}>
          Player Ranks
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {RANK_MILESTONES.map((m) => {
            const reached = xpInfo.level >= m.level;
            return (
              <div
                key={m.level}
                className={`rounded-2xl p-3 text-center ${
                  reached
                    ? 'bg-[#287BFF]/15 border border-[#00D9FF]/40'
                    : c.surfaceSubtle
                }`}
              >
                <div className={`font-mono-num text-xs font-bold ${reached ? c.accentText : c.textMuted}`}>
                  Lv. {m.level}
                </div>
                <div className={`mt-1 text-xs font-semibold ${reached ? c.textPrimary : c.textMuted}`}>
                  {m.title}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
