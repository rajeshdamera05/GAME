import React, { useEffect, useState } from 'react';
import { Check, Clock, Coins, Gift } from 'lucide-react';
import { LoginRewardsState } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { LOGIN_REWARD_DAYS } from '../engine/progression';

interface DailyRewardsViewProps {
  theme: ThemeConfig;
  loginRewards: LoginRewardsState;
  canClaimToday: boolean;
  onClaimReward: () => void;
}

function getCountdownToMidnight(): string {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export const DailyRewardsView: React.FC<DailyRewardsViewProps> = ({
  theme,
  loginRewards,
  canClaimToday,
  onClaimReward,
}) => {
  const c = theme.classes;
  const [countdown, setCountdown] = useState(getCountdownToMidnight());

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getCountdownToMidnight()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nextDayIndex = canClaimToday
    ? (loginRewards.consecutiveDays % 7) + 1
    : loginRewards.consecutiveDays || 1;
  const todayReward = LOGIN_REWARD_DAYS[nextDayIndex - 1] || LOGIN_REWARD_DAYS[0];

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div>
        <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
          Daily Login Rewards
        </h1>
        <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
          Check in every day for escalating coin bonuses — separate from Daily Challenge rewards.
        </p>
      </div>

      {/* Reward Chest Hero */}
      <section className={`rounded-3xl p-6 sm:p-8 text-center ${c.surface}`}>
        <div
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl ${
            canClaimToday
              ? 'animate-chest-bob bg-gradient-to-br from-[#FFC857] to-[#E59819] text-[#071426] shadow-lg shadow-amber-500/25'
              : `${c.surfaceSubtle} ${c.textMuted}`
          }`}
        >
          <Gift className="h-10 w-10" />
        </div>

        <h2 className={`mt-5 font-display text-2xl font-extrabold ${c.textPrimary}`}>
          {canClaimToday
            ? `Day ${todayReward.day} Reward Ready!`
            : 'Today’s Gift Already Claimed'}
        </h2>
        <p className={`mt-1.5 text-sm ${c.textSecondary}`}>
          {canClaimToday
            ? `Claim ${todayReward.coins} bonus coins to continue your 7-day cycle.`
            : 'Come back tomorrow to unlock the next reward chest.'}
        </p>

        <div className="mt-6 flex flex-col items-center gap-3">
          <button
            type="button"
            disabled={!canClaimToday}
            onClick={onClaimReward}
            className={`inline-flex h-12 min-w-[220px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              canClaimToday
                ? 'bg-[#FFC857] text-[#071426] hover:bg-amber-300'
                : `${c.surfaceSubtle} ${c.textMuted}`
            }`}
          >
            {canClaimToday ? (
              <>
                <Coins className="h-4 w-4" />
                <span>Claim +{todayReward.coins} Coins</span>
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                <span>Claimed Today</span>
              </>
            )}
          </button>

          <div className={`inline-flex items-center gap-1.5 text-xs font-mono-num ${c.textMuted}`}>
            <Clock className="h-3.5 w-3.5" />
            <span>Next reward in {countdown}</span>
          </div>
        </div>
      </section>

      {/* 7-Day Calendar Grid */}
      <section className={`rounded-3xl p-5 sm:p-6 ${c.surface}`}>
        <div className="mb-4 flex items-center justify-between text-xs">
          <span className={`font-semibold ${c.textPrimary}`}>7-Day Reward Calendar</span>
          <span className={`font-mono-num ${c.textMuted}`}>
            Total claims: {loginRewards.totalClaims}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {LOGIN_REWARD_DAYS.map((slot) => {
            const isClaimed = loginRewards.claimedDaysInCycle.includes(slot.day);
            const isCurrent = canClaimToday && slot.day === nextDayIndex;

            return (
              <div
                key={slot.day}
                className={`flex flex-col items-center justify-center rounded-2xl p-4 text-center ${
                  isCurrent
                    ? 'ring-2 ring-[#FFC857] bg-[#FFC857]/15'
                    : isClaimed
                    ? 'bg-emerald-500/15 border border-emerald-500/35'
                    : c.surfaceSubtle
                }`}
              >
                <span className={`text-xs font-semibold ${c.textMuted}`}>{slot.label}</span>
                <div className="my-2 flex h-9 w-9 items-center justify-center rounded-xl bg-black/10">
                  {isClaimed ? (
                    <Check className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Coins className={`h-5 w-5 ${isCurrent ? 'text-[#FFC857]' : 'text-amber-400/70'}`} />
                  )}
                </div>
                <span className={`font-mono-num text-sm font-bold ${isClaimed ? 'text-emerald-400' : c.textPrimary}`}>
                  +{slot.coins}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
