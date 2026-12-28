import React from 'react';
import { GridNovaLogo } from './GridNovaLogo';

interface SplashScreenProps {
  onDismiss: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDismiss }) => {
  return (
    <div
      onClick={onDismiss}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onDismiss();
      }}
      aria-label="Skip intro splash screen"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#071426] px-6 text-center cursor-pointer"
    >
      <div className="animate-splash-in flex flex-col items-center">
        <GridNovaLogo size={96} animated />
        <h1 className="mt-6 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FF]">
          GridNova Sudoku
        </h1>
        <p className="mt-2 text-base sm:text-lg font-medium text-[#00D9FF]">
          Train Your Mind. Master Every Grid.
        </p>
        <div className="mt-10 h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full origin-left bg-gradient-to-r from-[#287BFF] via-[#00D9FF] to-[#FFC857] transition-transform duration-700" />
        </div>
        <p className="mt-8 text-xs font-medium tracking-wider text-slate-400">
          Powered by NovaPixel Games
        </p>
      </div>
    </div>
  );
};
