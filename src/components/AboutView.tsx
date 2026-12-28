import React from 'react';
import { ShieldCheck, Smartphone, WifiOff } from 'lucide-react';
import { ThemeConfig } from '../engine/themes';
import { GridNovaLogo } from './GridNovaLogo';

interface AboutViewProps {
  theme: ThemeConfig;
}

export const AboutView: React.FC<AboutViewProps> = ({ theme }) => {
  const c = theme.classes;

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <section className={`rounded-3xl p-6 sm:p-8 text-center ${c.surface}`}>
        <div className="flex justify-center">
          <GridNovaLogo size={76} animated />
        </div>
        <h1 className={`mt-4 font-display text-3xl font-extrabold ${c.textPrimary}`}>
          GridNova Sudoku
        </h1>
        <p className={`mt-1 text-sm font-semibold ${c.accentText}`}>
          Train Your Mind. Master Every Grid.
        </p>

        <div className={`mt-6 grid grid-cols-2 gap-4 border-t pt-5 text-left text-sm sm:grid-cols-4 ${c.border}`}>
          <div>
            <div className={`text-xs ${c.textMuted}`}>Game</div>
            <div className={`mt-0.5 font-semibold ${c.textPrimary}`}>GridNova Sudoku</div>
          </div>
          <div>
            <div className={`text-xs ${c.textMuted}`}>Developer</div>
            <div className={`mt-0.5 font-semibold ${c.textPrimary}`}>NovaPixel Games</div>
          </div>
          <div>
            <div className={`text-xs ${c.textMuted}`}>Version</div>
            <div className={`mt-0.5 font-mono-num font-semibold ${c.textPrimary}`}>2.0.0</div>
          </div>
          <div>
            <div className={`text-xs ${c.textMuted}`}>Category</div>
            <div className={`mt-0.5 font-semibold ${c.textPrimary}`}>Puzzle & Brain</div>
          </div>
        </div>
      </section>

      <section className={`rounded-3xl p-6 space-y-3 ${c.surface}`}>
        <h2 className={`font-display text-xl font-bold ${c.textPrimary}`}>
          About the Game
        </h2>
        <p className={`text-sm leading-relaxed ${c.textSecondary}`}>
          GridNova Sudoku is a logic puzzle suite crafted by NovaPixel Games for focused, ad-free play on mobile, tablet, and desktop. Every board is generated with algorithmic uniqueness verification and paired with educational hints that explain the exact reasoning behind each move.
        </p>
        <p className={`text-sm leading-relaxed ${c.textSecondary}`}>
          Play Classic 9×9, Mini 4×4, 6×6, Killer Sudoku with sum cages, zoomable 16×16 grids, Time Attack countdown challenges, Daily Challenges, and a 100-level Adventure Mode spanning five themed worlds.
        </p>
      </section>

      <section className={`rounded-3xl p-6 space-y-4 ${c.surface}`}>
        <h2 className={`font-display text-xl font-bold ${c.textPrimary}`}>
          Privacy & Offline Play
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <p className={c.textSecondary}>
              <strong className={c.textPrimary}>Local storage only:</strong> All puzzles, statistics, profiles, achievements, daily streaks, coins, and unlocked themes are stored strictly on your device. No account or sign-in is required.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-[#00D9FF]" />
            <p className={c.textSecondary}>
              <strong className={c.textPrimary}>Offline-ready:</strong> All puzzle generation, solving, audio synthesis, and saving run locally in the app without external APIs or paid services.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC857]" />
            <p className={c.textSecondary}>
              <strong className={c.textPrimary}>Ad-free & mobile packaged:</strong> No advertisements, no real-money purchases, and configured for clean mobile installation with Android package ID <span className="font-mono-num">com.novapixelgames.gridnova</span>.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
