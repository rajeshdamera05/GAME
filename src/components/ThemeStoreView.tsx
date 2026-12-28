import React, { useState } from 'react';
import { Check, Coins, Lock } from 'lucide-react';
import { ThemeId } from '../types/sudoku';
import { ORDERED_THEMES, THEMES, ThemeConfig } from '../engine/themes';

interface ThemeStoreViewProps {
  theme: ThemeConfig;
  activeThemeId: ThemeId;
  unlockedThemes: ThemeId[];
  coins: number;
  onSelectOrUnlockTheme: (themeId: ThemeId) => void;
}

export const ThemeStoreView: React.FC<ThemeStoreViewProps> = ({
  theme,
  activeThemeId,
  unlockedThemes,
  coins,
  onSelectOrUnlockTheme,
}) => {
  const c = theme.classes;
  const [confirmThemeId, setConfirmThemeId] = useState<ThemeId | null>(null);
  const confirmTheme = confirmThemeId ? THEMES[confirmThemeId] : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
            Theme Store
          </h1>
          <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
            Unlock 10 handcrafted board palettes using earned coins — zero real-money purchases.
          </p>
        </div>

        <div className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 font-mono-num text-sm font-bold ${c.surface}`}>
          <Coins className="h-4 w-4 text-[#FFC857]" />
          <span>{coins.toLocaleString()} Coins</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ORDERED_THEMES.map((id) => {
          const t = THEMES[id];
          const isUnlocked = unlockedThemes.includes(id);
          const isActive = activeThemeId === id;
          const canAfford = coins >= t.price;

          return (
            <div
              key={id}
              className={`flex flex-col justify-between overflow-hidden rounded-2xl transition-all ${c.surface} ${
                isActive ? `ring-2 ${c.accentBorder}` : ''
              }`}
            >
              {/* Live Miniature Board Preview */}
              <div
                className="relative flex items-center justify-between gap-4 p-4"
                style={{ backgroundColor: t.swatch[0] }}
              >
                <div className="grid h-16 w-16 grid-cols-3 grid-rows-3 overflow-hidden rounded-lg border border-white/25 shadow-sm">
                  {[5, 0, 2, 0, 8, 0, 3, 0, 7].map((n, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-center font-mono-num text-[11px] font-bold border-[0.5px] ${
                        idx === 4
                          ? t.classes.cellBgSelected
                          : idx === 1 || idx === 3 || idx === 5 || idx === 7
                          ? t.classes.cellBgPeer
                          : t.classes.cellBgDefault
                      } ${t.classes.boardCellLine}`}
                    >
                      {n !== 0 && (
                        <span className={idx === 4 ? t.classes.userText : t.classes.clueText}>
                          {n}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1.5">
                    {t.swatch.map((hex, i) => (
                      <span
                        key={i}
                        className="h-4 w-4 rounded-full border border-white/30"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <span
                    className={`font-mono-num text-xs font-semibold ${
                      t.isDark ? 'text-slate-200' : 'text-slate-700'
                    }`}
                  >
                    {isActive
                      ? 'Active'
                      : isUnlocked
                      ? 'Owned'
                      : t.price === 0
                      ? 'Free'
                      : `${t.price} Coins`}
                  </span>
                </div>
              </div>

              {/* Details & Action */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className={`font-display text-lg font-bold ${c.textPrimary}`}>
                    {t.name}
                  </h2>
                  <p className={`mt-1 text-xs leading-relaxed ${c.textSecondary}`}>
                    {t.description}
                  </p>
                </div>

                <div className="mt-4">
                  {isActive ? (
                    <div
                      className={`inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold ${c.surfaceSubtle} ${c.accentText}`}
                    >
                      <Check className="h-4 w-4" />
                      <span>Applied</span>
                    </div>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectOrUnlockTheme(id)}
                      className={`h-11 w-full rounded-xl text-xs font-semibold transition-colors cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
                    >
                      Apply Theme
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => setConfirmThemeId(id)}
                      className={`inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${c.accentBg} ${c.accentBgHover}`}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span className="font-mono-num">Unlock · {t.price} Coins</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase Confirmation Modal */}
      {confirmTheme && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
          <div className={`w-full max-w-sm rounded-2xl p-6 ${c.surface}`}>
            <h2 className={`font-display text-xl font-bold ${c.textPrimary}`}>
              Unlock {confirmTheme.name}?
            </h2>
            <p className={`mt-2 text-sm ${c.textSecondary}`}>
              Spend <strong className="font-mono-num text-[#FFC857]">{confirmTheme.price} coins</strong> to unlock and apply the {confirmTheme.name} theme permanently.
            </p>
            <div className="mt-2 text-xs font-mono-num text-slate-400">
              Balance after purchase: {coins - confirmTheme.price} coins
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmThemeId(null)}
                className={`h-10 rounded-xl px-4 text-sm font-medium cursor-pointer ${c.surfaceSubtle} ${c.textPrimary}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = confirmTheme.id;
                  setConfirmThemeId(null);
                  onSelectOrUnlockTheme(id);
                }}
                className={`h-10 rounded-xl px-4 text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                Confirm Purchase
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
