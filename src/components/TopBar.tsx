import React from 'react';
import {
  ArrowLeft,
  Compass,
  Grid3X3,
  Home,
  Palette,
  Settings,
  BarChart3,
  Coins,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ScreenView } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import { GridNovaLogo } from './GridNovaLogo';

interface TopBarProps {
  screen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
  onBack: () => void;
  coins: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  theme: ThemeConfig;
  hasActiveGame: boolean;
}

const DESKTOP_NAV: Array<{ id: ScreenView; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'modes', label: 'Modes' },
  { id: 'store', label: 'Store' },
  { id: 'stats', label: 'Stats' },
];

const MOBILE_TABS: Array<{ id: ScreenView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'adventure', label: 'Adventure', icon: Compass },
  { id: 'modes', label: 'Modes', icon: Grid3X3 },
  { id: 'store', label: 'Store', icon: Palette },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
];

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  onNavigate,
  onBack,
  coins,
  soundEnabled,
  onToggleSound,
  theme,
  hasActiveGame,
}) => {
  const c = theme.classes;

  return (
    <>
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md pt-safe transition-colors ${c.border} ${
          theme.isDark ? 'bg-[#071426]/80' : 'bg-white/90'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand mark or Back button */}
          <div className="flex items-center gap-2.5 shrink-0">
            {screen !== 'home' ? (
              <button
                type="button"
                onClick={onBack}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer ${c.surfaceHover} ${c.textPrimary}`}
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <GridNovaLogo size={32} />
            )}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer ${c.textPrimary}`}
            >
              GridNova Sudoku
            </button>
          </div>

          {/* Zone 2: Clean Single-Line Desktop Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="Primary Navigation"
          >
            {DESKTOP_NAV.map((item) => {
              const isActive =
                screen === item.id ||
                (item.id === 'modes' && (screen === 'levels' || screen === 'time-attack'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? `${c.accentText} font-semibold`
                      : `${c.textSecondary} hover:opacity-100`
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full ${c.accentBg}`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Coins, quick sound toggle, settings or resume */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('store')}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs sm:text-sm font-semibold font-mono-num transition-colors whitespace-nowrap shrink-0 cursor-pointer ${c.surfaceSubtle} ${c.textPrimary}`}
              title="Open Theme Store"
            >
              <Coins className="h-4 w-4 text-[#FFC857]" />
              <span>{coins.toLocaleString()}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className={`hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors shrink-0 cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 opacity-55" />
              )}
            </button>

            {screen !== 'game' && hasActiveGame ? (
              <button
                type="button"
                onClick={() => onNavigate('game')}
                className={`hidden sm:inline-flex h-10 items-center rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                Resume
              </button>
            ) : (
              screen !== 'settings' && (
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors shrink-0 cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
                  aria-label="Open Settings"
                >
                  <Settings className="h-4 w-4" />
                </button>
              )
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      {screen !== 'game' && (
        <nav
          className={`fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t backdrop-blur-md pb-safe md:hidden ${c.border} ${
            theme.isDark ? 'bg-[#071426]/92' : 'bg-white/95'
          }`}
          aria-label="Bottom Navigation"
        >
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              screen === tab.id ||
              (tab.id === 'modes' && (screen === 'levels' || screen === 'time-attack'));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  isActive ? `${c.accentText} font-semibold` : c.textMuted
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
};
