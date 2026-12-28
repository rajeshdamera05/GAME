import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  Info,
  Music,
  Palette,
  Trash2,
  Vibrate,
  Volume2,
} from 'lucide-react';
import {
  ControlLayoutOption,
  NumberSizeOption,
  ScreenView,
  SettingsState,
  ThemeId,
} from '../types/sudoku';
import { ORDERED_THEMES, THEMES, ThemeConfig } from '../engine/themes';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsViewProps {
  theme: ThemeConfig;
  activeThemeId: ThemeId;
  unlockedThemes: ThemeId[];
  settings: SettingsState;
  onSelectTheme: (themeId: ThemeId) => void;
  onUpdateSettings: (patch: Partial<SettingsState>) => void;
  onNavigate: (screen: ScreenView) => void;
  onResetAllData: () => void;
}

const SwitchToggle: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
  accentBg: string;
}> = ({ checked, onChange, label, accentBg }) => (
  <button
    type="button"
    role="switch"
    aria-label={label}
    aria-checked={checked}
    onClick={onChange}
    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
      checked ? accentBg : 'bg-slate-500/40'
    }`}
  >
    <span
      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  activeThemeId,
  unlockedThemes,
  settings,
  onSelectTheme,
  onUpdateSettings,
  onNavigate,
  onResetAllData,
}) => {
  const c = theme.classes;
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const ownedThemes = ORDERED_THEMES.filter((id) => unlockedThemes.includes(id));

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div>
        <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
          Settings
        </h1>
        <p className={`mt-1 text-sm sm:text-base ${c.textSecondary}`}>
          Audio, haptics, accessibility, controls, and local app preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Audio & Haptics */}
        <section className={`rounded-3xl p-6 space-y-5 ${c.surface}`}>
          <h2 className={`font-display text-lg font-bold ${c.textPrimary}`}>
            Audio & Feedback
          </h2>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Volume2 className={`h-5 w-5 ${c.accentText}`} />
              <div>
                <div className={`text-sm font-semibold ${c.textPrimary}`}>Sound Effects</div>
                <div className={`text-xs ${c.textMuted}`}>Clicks, entries, hints & chimes</div>
              </div>
            </div>
            <SwitchToggle
              checked={settings.soundEnabled}
              onChange={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              label="Toggle sound effects"
              accentBg={c.accentBg}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Music className={`h-5 w-5 ${c.accentText}`} />
              <div>
                <div className={`text-sm font-semibold ${c.textPrimary}`}>Background Music</div>
                <div className={`text-xs ${c.textMuted}`}>Gentle ambient focus chords</div>
              </div>
            </div>
            <SwitchToggle
              checked={settings.musicEnabled}
              onChange={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
              label="Toggle background music"
              accentBg={c.accentBg}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Vibrate className={`h-5 w-5 ${c.accentText}`} />
              <div>
                <div className={`text-sm font-semibold ${c.textPrimary}`}>Vibration / Haptics</div>
                <div className={`text-xs ${c.textMuted}`}>Tactile pulse on supported devices</div>
              </div>
            </div>
            <SwitchToggle
              checked={settings.vibrationEnabled}
              onChange={() =>
                onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })
              }
              label="Toggle vibration"
              accentBg={c.accentBg}
            />
          </div>

          {/* Owned Theme Quick Selector */}
          <div className="border-t pt-4 border-slate-500/15 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className={`flex items-center gap-2 text-sm font-semibold ${c.textPrimary}`}>
                <Palette className={`h-4 w-4 ${c.accentText}`} />
                Active Theme
              </span>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className={`text-xs font-semibold cursor-pointer ${c.accentText}`}
              >
                Open Theme Store
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {ownedThemes.map((id) => {
                const t = THEMES[id];
                const active = activeThemeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectTheme(id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer ${
                      active ? c.accentBg : `${c.surfaceSubtle} ${c.textPrimary}`
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: t.swatch[2] }}
                    />
                    <span>{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Gameplay & Accessibility */}
        <section className={`rounded-3xl p-6 space-y-5 ${c.surface}`}>
          <h2 className={`font-display text-lg font-bold ${c.textPrimary}`}>
            Gameplay & Accessibility
          </h2>

          <div>
            <div className={`text-sm font-semibold ${c.textPrimary}`}>Mistake Limit</div>
            <div className={`mt-2 grid grid-cols-3 gap-1.5 rounded-xl p-1 ${c.surfaceSubtle}`}>
              {[
                { label: '3', value: 3 },
                { label: '5', value: 5 },
                { label: 'Unlimited', value: 0 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ mistakeLimit: opt.value })}
                  className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                    settings.mistakeLimit === opt.value ? c.accentBg : c.textSecondary
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className={`text-sm font-semibold ${c.textPrimary}`}>Number Size</div>
            <div className={`mt-2 grid grid-cols-3 gap-1.5 rounded-xl p-1 ${c.surfaceSubtle}`}>
              {(
                [
                  { label: 'Normal', value: 'normal' },
                  { label: 'Large', value: 'large' },
                  { label: 'Extra Large', value: 'xl' },
                ] as Array<{ label: string; value: NumberSizeOption }>
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ numberSize: opt.value })}
                  className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                    settings.numberSize === opt.value ? c.accentBg : c.textSecondary
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className={`text-sm font-semibold ${c.textPrimary}`}>Control Layout (Desktop)</div>
            <div className={`mt-2 grid grid-cols-2 gap-1.5 rounded-xl p-1 ${c.surfaceSubtle}`}>
              {(
                [
                  { label: 'Right-Handed', value: 'right' },
                  { label: 'Left-Handed', value: 'left' },
                ] as Array<{ label: string; value: ControlLayoutOption }>
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ controlLayout: opt.value })}
                  className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                    settings.controlLayout === opt.value ? c.accentBg : c.textSecondary
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5 border-t pt-4 border-slate-500/15">
            <div className="flex items-center justify-between gap-4">
              <span className={`text-sm ${c.textPrimary}`}>Auto-Remove Notes</span>
              <SwitchToggle
                checked={settings.autoRemoveNotes}
                onChange={() => onUpdateSettings({ autoRemoveNotes: !settings.autoRemoveNotes })}
                label="Toggle auto-remove notes"
                accentBg={c.accentBg}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className={`text-sm ${c.textPrimary}`}>Highlight Related Cells</span>
              <SwitchToggle
                checked={settings.highlightPeers}
                onChange={() => onUpdateSettings({ highlightPeers: !settings.highlightPeers })}
                label="Toggle highlight related cells"
                accentBg={c.accentBg}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className={`text-sm ${c.textPrimary}`}>Highlight Matching Numbers</span>
              <SwitchToggle
                checked={settings.highlightSameNumbers}
                onChange={() =>
                  onUpdateSettings({ highlightSameNumbers: !settings.highlightSameNumbers })
                }
                label="Toggle highlight matching numbers"
                accentBg={c.accentBg}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className={`text-sm ${c.textPrimary}`}>Reduced Motion</span>
              <SwitchToggle
                checked={settings.reducedMotion}
                onChange={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                label="Toggle reduced motion"
                accentBg={c.accentBg}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className={`text-sm ${c.textPrimary}`}>High Contrast Focus</span>
              <SwitchToggle
                checked={settings.highContrast}
                onChange={() => onUpdateSettings({ highContrast: !settings.highContrast })}
                label="Toggle high contrast"
                accentBg={c.accentBg}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Shortcuts & App Section */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('tutorial')}
          className={`flex items-center gap-3 rounded-2xl p-4 text-left cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <BookOpen className="h-5 w-5 text-emerald-400 shrink-0" />
          <div>
            <div className={`text-sm font-bold ${c.textPrimary}`}>Replay Tutorial</div>
            <div className={`text-[11px] ${c.textMuted}`}>Interactive guide</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('about')}
          className={`flex items-center gap-3 rounded-2xl p-4 text-left cursor-pointer ${c.surface} ${c.surfaceHover}`}
        >
          <Info className={`h-5 w-5 shrink-0 ${c.accentText}`} />
          <div>
            <div className={`text-sm font-bold ${c.textPrimary}`}>About Game</div>
            <div className={`text-[11px] ${c.textMuted}`}>v2.0.0 & Privacy</div>
          </div>
        </button>

        {!isInstalled && (isInstallable || isIOS) ? (
          <button
            type="button"
            onClick={() => (isInstallable ? install() : setShowIOSGuide(true))}
            className={`flex items-center gap-3 rounded-2xl p-4 text-left cursor-pointer ${c.surface} ${c.surfaceHover}`}
          >
            <Download className="h-5 w-5 text-[#FFC857] shrink-0" />
            <div>
              <div className={`text-sm font-bold ${c.textPrimary}`}>Install App</div>
              <div className={`text-[11px] ${c.textMuted}`}>Add to Home Screen</div>
            </div>
          </button>
        ) : (
          <div className={`flex items-center gap-3 rounded-2xl p-4 ${c.surfaceSubtle}`}>
            <Download className={`h-5 w-5 shrink-0 ${c.textMuted}`} />
            <div>
              <div className={`text-sm font-semibold ${c.textPrimary}`}>
                {isInstalled ? 'App Installed' : 'Offline Ready'}
              </div>
              <div className={`text-[11px] ${c.textMuted}`}>Local cache enabled</div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="flex items-center gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-left text-rose-400 hover:bg-rose-500/20 cursor-pointer"
        >
          <Trash2 className="h-5 w-5 shrink-0" />
          <div>
            <div className="text-sm font-bold">Reset Data</div>
            <div className="text-[11px] opacity-80">Clear local save</div>
          </div>
        </button>
      </div>

      {/* iOS Install Guide */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
          <div className={`w-full max-w-sm rounded-2xl p-6 ${c.surface}`}>
            <h2 className={`font-display text-lg font-bold ${c.textPrimary}`}>
              Install on iPhone / iPad
            </h2>
            <p className={`mt-2 text-sm leading-relaxed ${c.textSecondary}`}>
              1. Tap the <strong>Share</strong> button in Safari toolbar.
              <br />
              2. Scroll down and select <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className={`mt-5 h-10 w-full rounded-xl text-sm font-semibold cursor-pointer ${c.accentBg}`}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
          <div className={`w-full max-w-sm rounded-2xl p-6 ${c.surface}`}>
            <h2 className={`font-display text-xl font-bold ${c.textPrimary}`}>
              Reset All Progress?
            </h2>
            <p className={`mt-2 text-sm ${c.textSecondary}`}>
              This permanently clears your saved games, statistics, XP, Adventure levels, achievements, coins, and unlocked themes.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className={`h-10 rounded-xl px-4 text-sm font-medium cursor-pointer ${c.surfaceSubtle} ${c.textPrimary}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  onResetAllData();
                }}
                className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
