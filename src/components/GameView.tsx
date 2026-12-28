import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Coins,
  Eraser,
  Lightbulb,
  Pause,
  Pencil,
  Play,
  Redo2,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Timer,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ActiveGameState,
  HintFeedback,
  SettingsState,
  VictorySummary,
} from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';
import {
  DIFFICULTY_META,
  MODE_META,
  formatTime,
  getConflictsGeneric,
  getDigitCounts,
} from '../engine/sudoku';
import { ACHIEVEMENTS } from '../engine/progression';
import { shareVictoryResult } from '../engine/shareCard';
import { SudokuBoard } from './SudokuBoard';

interface GameViewProps {
  game: ActiveGameState;
  theme: ThemeConfig;
  settings: SettingsState;
  playerName: string;
  coins: number;
  victorySummary: VictorySummary | null;
  hintFeedback: HintFeedback | null;
  lastAnimatedCell: {
    row: number;
    col: number;
    type: 'pop' | 'shake';
    key: number;
  } | null;
  celebratingDigit: number | null;
  onEnterNumber: (row: number, col: number, num: number, notesMode: boolean) => void;
  onEraseCell: (row: number, col: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onHint: (selectedCell: { row: number; col: number } | null) => void;
  onDismissHint: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onSecondChance: () => void;
  onNextPuzzle: () => void;
  onReturnHome: () => void;
}

export const GameView: React.FC<GameViewProps> = ({
  game,
  theme,
  settings,
  playerName,
  coins,
  victorySummary,
  hintFeedback,
  lastAnimatedCell,
  celebratingDigit,
  onEnterNumber,
  onEraseCell,
  onUndo,
  onRedo,
  onHint,
  onDismissHint,
  onTogglePause,
  onRestart,
  onSecondChance,
  onNextPuzzle,
  onReturnHome,
}) => {
  const c = theme.classes;
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [highlightedNumber, setHighlightedNumber] = useState<number | null>(null);
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const conflicts = useMemo(
    () =>
      getConflictsGeneric(
        game.userGrid,
        game.size,
        game.boxRows,
        game.boxCols,
        game.cages
      ),
    [game.userGrid, game.size, game.boxRows, game.boxCols, game.cages]
  );

  const digitCounts = useMemo(
    () => getDigitCounts(game.userGrid, game.size),
    [game.userGrid, game.size]
  );

  const meta = DIFFICULTY_META[game.difficulty];
  const isPaused = game.status === 'paused';
  const isWon = game.status === 'won';
  const isLost = game.status === 'lost';
  const isPlaying = game.status === 'playing';
  const isTimeAttack = game.timeRemainingSeconds !== undefined && game.timeAttackLimitSeconds !== undefined;
  const isUrgent = isTimeAttack && (game.timeRemainingSeconds ?? 999) <= 60;
  const isHex = game.size === 16;

  useEffect(() => {
    setSelectedCell(null);
    setHighlightedNumber(null);
    setConfirmRestartOpen(false);
    setShareFeedback(null);
    setZoom(1);
  }, [game.id]);

  // Victory canvas confetti burst
  useEffect(() => {
    if (!isWon) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      settings.reducedMotion ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = ['#287BFF', '#00D9FF', '#FFC857', '#8758FF', '#10B981'];
    const particles = Array.from({ length: 85 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.34,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 11 - 3,
      size: 4 + Math.random() * 5,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26;
        p.rotation += p.vr;
        p.alpha -= 0.01;
        if (p.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isWon, settings.reducedMotion]);

  // Keyboard navigation & input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (confirmRestartOpen || isWon || isLost) return;

      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        onTogglePause();
        return;
      }

      if (!isPlaying) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) onRedo();
        else onUndo();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        onRedo();
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNotesMode((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        onHint(selectedCell);
        return;
      }

      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight'
      ) {
        e.preventDefault();
        setHighlightedNumber(null);
        setSelectedCell((prev) => {
          if (!prev) return { row: 0, col: 0 };
          let { row, col } = prev;
          if (e.key === 'ArrowUp') row = (row + game.size - 1) % game.size;
          if (e.key === 'ArrowDown') row = (row + 1) % game.size;
          if (e.key === 'ArrowLeft') col = (col + game.size - 1) % game.size;
          if (e.key === 'ArrowRight') col = (col + 1) % game.size;
          return { row, col };
        });
        return;
      }

      if (e.key >= '1' && e.key <= '9' && game.size <= 9) {
        const num = Number(e.key);
        if (num <= game.size) {
          e.preventDefault();
          if (selectedCell) {
            const isClue = game.initialPuzzle[selectedCell.row][selectedCell.col] !== 0;
            if (isClue) {
              setHighlightedNumber((prev) => (prev === num ? null : num));
            } else {
              setHighlightedNumber(num);
              onEnterNumber(selectedCell.row, selectedCell.col, num, notesMode);
            }
          } else {
            setHighlightedNumber((prev) => (prev === num ? null : num));
          }
        }
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        if (selectedCell) {
          onEraseCell(selectedCell.row, selectedCell.col);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    confirmRestartOpen,
    game.initialPuzzle,
    game.size,
    isLost,
    isPlaying,
    isWon,
    notesMode,
    onEnterNumber,
    onEraseCell,
    onHint,
    onRedo,
    onTogglePause,
    onUndo,
    selectedCell,
  ]);

  const handleSelectCell = (row: number, col: number) => {
    if (!isPlaying) return;
    setSelectedCell({ row, col });
    const val = game.userGrid[row][col];
    setHighlightedNumber(val !== 0 ? val : null);
  };

  const handleKeypadClick = (num: number) => {
    if (!isPlaying) return;
    if (selectedCell) {
      const isClue = game.initialPuzzle[selectedCell.row][selectedCell.col] !== 0;
      if (isClue) {
        setHighlightedNumber((prev) => (prev === num ? null : num));
      } else {
        setHighlightedNumber(num);
        onEnterNumber(selectedCell.row, selectedCell.col, num, notesMode);
      }
    } else {
      setHighlightedNumber((prev) => (prev === num ? null : num));
    }
  };

  const handleShare = async () => {
    if (!victorySummary) return;
    const outcome = await shareVictoryResult(victorySummary, playerName);
    setShareFeedback(
      outcome === 'shared'
        ? 'Shared!'
        : outcome === 'downloaded'
        ? 'Result card saved & text copied!'
        : 'Copied to clipboard!'
    );
    window.setTimeout(() => setShareFeedback(null), 2600);
  };

  const canUndo = game.historyIndex > 0 && isPlaying;
  const canRedo = game.historyIndex < game.history.length - 1 && isPlaying;
  const hintsRemaining = Math.max(0, game.maxHints - game.hintsUsed);

  const digits = Array.from({ length: game.size }, (_, i) => i + 1);
  const keypadColsClass =
    game.size === 4
      ? 'grid-cols-4'
      : game.size === 6
      ? 'grid-cols-6 lg:grid-cols-3'
      : isHex
      ? 'grid-cols-8 lg:grid-cols-4'
      : 'grid-cols-9 lg:grid-cols-3';

  const modeTitle = game.adventureLevel
    ? `Adventure L${game.adventureLevel}`
    : MODE_META[game.mode].shortLabel;

  const leftHanded = settings.controlLayout === 'left';

  const controlsSection = (
    <div className="space-y-4">
      {/* Action Toolbar */}
      <div className="grid grid-cols-5 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${c.surface} ${c.surfaceHover} ${c.textPrimary}`}
        >
          <Undo2 className="h-4 w-4" />
          <span>Undo</span>
        </button>

        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${c.surface} ${c.surfaceHover} ${c.textPrimary}`}
        >
          <Redo2 className="h-4 w-4" />
          <span>Redo</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (selectedCell && isPlaying) {
              onEraseCell(selectedCell.row, selectedCell.col);
            }
          }}
          disabled={!isPlaying || !selectedCell}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${c.surface} ${c.surfaceHover} ${c.textPrimary}`}
        >
          <Eraser className="h-4 w-4" />
          <span>Erase</span>
        </button>

        <button
          type="button"
          onClick={() => setNotesMode((prev) => !prev)}
          disabled={!isPlaying}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
            notesMode ? c.accentBg : `${c.surface} ${c.surfaceHover} ${c.textPrimary}`
          }`}
          aria-pressed={notesMode}
        >
          <Pencil className="h-4 w-4" />
          <span>{notesMode ? 'Notes ON' : 'Notes'}</span>
        </button>

        <button
          type="button"
          onClick={() => onHint(selectedCell)}
          disabled={!isPlaying || hintsRemaining <= 0}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${c.surface} ${c.surfaceHover} ${c.textPrimary}`}
        >
          <Lightbulb className="h-4 w-4 text-[#FFC857]" />
          <span className="font-mono-num">Hint ({hintsRemaining})</span>
        </button>
      </div>

      {/* Number Keypad */}
      <div className={`rounded-2xl p-3 sm:p-4 ${c.surface}`}>
        <div className="mb-2.5 flex items-center justify-between text-xs gap-2">
          <span className={`font-medium ${c.textSecondary}`}>
            {notesMode ? 'Pencil Mode active' : `Digits 1–${game.size}`}
          </span>
          {highlightedNumber !== null && (
            <button
              type="button"
              onClick={() => setHighlightedNumber(null)}
              className={`font-medium cursor-pointer whitespace-nowrap ${c.accentText}`}
            >
              Clear highlight
            </button>
          )}
        </div>

        <div className={`grid gap-1.5 sm:gap-2 ${keypadColsClass}`}>
          {digits.map((num) => {
            const count = digitCounts[num] || 0;
            const remaining = Math.max(0, game.size - count);
            const isCompleted = remaining === 0;
            const isHighlighted = highlightedNumber === num;

            return (
              <button
                key={num}
                type="button"
                onClick={() => handleKeypadClick(num)}
                disabled={!isPlaying}
                className={`flex ${
                  isHex ? 'min-h-[42px]' : 'min-h-[48px] lg:min-h-[58px]'
                } flex-col items-center justify-center rounded-xl transition-all duration-100 active:scale-95 cursor-pointer ${
                  isHighlighted
                    ? c.keypadActive
                    : isCompleted
                    ? c.keypadCompleted
                    : `${c.keypadBg} ${c.keypadHover}`
                }`}
                aria-label={`Number ${num}, ${remaining} remaining`}
              >
                <span className={`font-mono-num font-bold leading-none ${isHex ? 'text-base' : 'text-lg sm:text-2xl'}`}>
                  {num}
                </span>
                <span className="mt-0.5 font-mono-num text-[9px] sm:text-[10px] opacity-75 leading-none">
                  {isCompleted ? 'Done' : remaining}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isHex && (
        <div className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs ${c.surfaceSubtle}`}>
          <span className={c.textSecondary}>Board Zoom: {Math.round(zoom * 100)}%</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${c.surface}`}
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${c.surface}`}
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop Shortcut Bar */}
      <div className={`hidden lg:block rounded-xl px-4 py-3 text-xs ${c.surfaceSubtle} ${c.textMuted}`}>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <span><strong className={c.textSecondary}>Arrows</strong> Move</span>
          {!isHex && <span><strong className={c.textSecondary}>1–{game.size}</strong> Enter</span>}
          <span><strong className={c.textSecondary}>N</strong> Notes</span>
          <span><strong className={c.textSecondary}>Del</strong> Erase</span>
          <span><strong className={c.textSecondary}>H</strong> Hint</span>
          <span><strong className={c.textSecondary}>P</strong> Pause</span>
        </div>
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      {isWon && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-50"
          aria-hidden="true"
        />
      )}

      {/* Status Bar */}
      <div className={`mx-auto mb-4 flex max-w-[960px] flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 ${c.surface}`}>
        <div>
          <span className={`font-display text-base font-bold ${c.textPrimary}`}>
            {modeTitle}
          </span>
          <span className={`ml-2 text-xs font-medium ${c.textMuted}`}>
            · {meta.label}
          </span>
        </div>

        <div className="flex items-center gap-3.5 sm:gap-5 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5">
            <span className={c.textMuted}>Mistakes</span>
            <span
              className={`font-mono-num font-bold ${
                settings.mistakeLimit > 0 &&
                game.mistakes >= settings.mistakeLimit - 1 &&
                game.mistakes > 0
                  ? 'text-rose-500'
                  : c.textPrimary
              }`}
            >
              {settings.mistakeLimit > 0
                ? `${game.mistakes}/${settings.mistakeLimit}`
                : game.mistakes}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <span className={c.textMuted}>Score</span>
            <span className={`font-mono-num font-bold ${c.textPrimary}`}>{game.score}</span>
          </div>

          <div className={`flex items-center gap-1.5 ${isUrgent ? 'text-rose-400 animate-urgent-pulse' : ''}`}>
            {isTimeAttack ? (
              <Timer className={`h-4 w-4 ${isUrgent ? 'text-rose-400' : c.accentText}`} />
            ) : (
              <span className={c.textMuted}>Time</span>
            )}
            <span className={`font-mono-num font-bold ${isUrgent ? 'text-rose-400' : c.textPrimary}`}>
              {isTimeAttack
                ? formatTime(game.timeRemainingSeconds || 0)
                : formatTime(game.elapsedSeconds)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePause}
              disabled={isWon || isLost}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer disabled:opacity-40 ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
              aria-label={isPaused ? 'Resume game' : 'Pause game'}
            >
              {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setConfirmRestartOpen(true)}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
              aria-label="Restart puzzle"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Time Attack Progress Bar */}
      {isTimeAttack && game.timeAttackLimitSeconds && (
        <div className="mx-auto mb-4 h-1.5 max-w-[960px] overflow-hidden rounded-full bg-slate-500/20">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isUrgent ? 'bg-rose-500' : 'bg-gradient-to-r from-[#287BFF] to-[#00D9FF]'
            }`}
            style={{
              width: `${Math.min(
                100,
                Math.round(((game.timeRemainingSeconds || 0) / game.timeAttackLimitSeconds) * 100)
              )}%`,
            }}
          />
        </div>
      )}

      {/* Educational Smart Hint Banner */}
      {hintFeedback && (
        <div
          className={`mx-auto mb-4 flex max-w-[960px] items-start justify-between gap-3 rounded-2xl px-4 py-3 text-xs sm:text-sm ${c.surfaceSubtle}`}
          role="status"
        >
          <div className="flex items-start gap-2.5">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC857]" />
            <div>
              <span className="font-bold text-[#FFC857]">{hintFeedback.label}</span>
              <span className={`ml-2 font-mono-num font-bold ${c.textPrimary}`}>
                R{hintFeedback.row + 1}C{hintFeedback.col + 1} = {hintFeedback.value}
              </span>
              <p className={`mt-0.5 ${c.textSecondary}`}>{hintFeedback.reason}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissHint}
            className={`rounded-lg p-1 cursor-pointer ${c.textMuted}`}
            aria-label="Dismiss hint"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Board & Controls Layout */}
      <div className="mx-auto grid max-w-[960px] grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className={leftHanded ? 'lg:col-span-5 lg:order-1 order-2' : 'lg:col-span-5 lg:order-2 order-2'}>
          {controlsSection}
        </div>
        <div className={leftHanded ? 'lg:col-span-7 lg:order-2 order-1' : 'lg:col-span-7 lg:order-1 order-1'}>
          <SudokuBoard
            size={game.size}
            boxRows={game.boxRows}
            boxCols={game.boxCols}
            initialPuzzle={game.initialPuzzle}
            userGrid={game.userGrid}
            solution={game.solution}
            notes={game.notes}
            cages={game.cages}
            conflicts={conflicts}
            selectedCell={selectedCell}
            highlightedNumber={highlightedNumber}
            hintCell={hintFeedback ? { row: hintFeedback.row, col: hintFeedback.col } : null}
            hintRelatedCells={hintFeedback?.relatedCells}
            lastAnimatedCell={lastAnimatedCell}
            celebratingDigit={celebratingDigit}
            highlightPeers={settings.highlightPeers}
            highlightSameNumbers={settings.highlightSameNumbers}
            numberSize={settings.numberSize}
            zoom={zoom}
            isPaused={isPaused}
            isWon={isWon}
            highContrast={settings.highContrast}
            theme={theme}
            onSelectCell={handleSelectCell}
            onResume={onTogglePause}
          />
        </div>
      </div>

      {/* Restart Confirmation Modal */}
      {confirmRestartOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className={`w-full max-w-sm rounded-2xl p-6 ${c.surface}`}>
            <h2 className={`font-display text-xl font-bold ${c.textPrimary}`}>Restart Puzzle?</h2>
            <p className={`mt-2 text-sm ${c.textSecondary}`}>
              Clears all your entries and notes on this grid and resets the timer.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmRestartOpen(false)}
                className={`h-10 rounded-xl px-4 text-sm font-medium cursor-pointer ${c.surfaceSubtle} ${c.textPrimary}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmRestartOpen(false);
                  setSelectedCell(null);
                  setHighlightedNumber(null);
                  onRestart();
                }}
                className={`h-10 rounded-xl px-4 text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                Restart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Modal */}
      {isWon && victorySummary && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className={`max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl p-6 sm:p-7 ${c.surface}`}>
            <div className="text-center">
              <div className="mb-3 flex justify-center gap-2">
                {[1, 2, 3].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className={`h-9 w-9 ${
                      starIdx <= victorySummary.stars
                        ? 'fill-[#FFC857] text-[#FFC857]'
                        : 'text-slate-500/35'
                    }`}
                  />
                ))}
              </div>
              <h2 className={`font-display text-2xl sm:text-3xl font-extrabold ${c.textPrimary}`}>
                Puzzle Complete!
              </h2>
              <p className={`mt-1 text-xs sm:text-sm ${c.textSecondary}`}>
                {victorySummary.adventureLevel
                  ? `Adventure Level ${victorySummary.adventureLevel}`
                  : MODE_META[victorySummary.mode].label}
                {' · '}
                {DIFFICULTY_META[victorySummary.difficulty].label}
                {victorySummary.isNewBestTime ? ' · New Best Time!' : ''}
              </p>
            </div>

            {victorySummary.completedWorldId && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#FFC857]/40 bg-[#FFC857]/15 px-4 py-3 text-amber-200">
                <Award className="h-6 w-6 shrink-0 text-[#FFC857]" />
                <div className="text-xs sm:text-sm">
                  <div className="font-bold">World {victorySummary.completedWorldId} Completed!</div>
                  <div className="opacity-90">Huge mastery bonus coins awarded.</div>
                </div>
              </div>
            )}

            {victorySummary.unlockedSevenDayBadge && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-emerald-200">
                <Award className="h-6 w-6 shrink-0 text-emerald-400" />
                <div className="text-xs sm:text-sm">
                  <div className="font-bold">7-Day Streak Master Unlocked!</div>
                </div>
              </div>
            )}

            {victorySummary.leveledUp && (
              <div className="mt-3 rounded-2xl border border-[#00D9FF]/40 bg-[#00D9FF]/15 px-4 py-2.5 text-center text-xs sm:text-sm font-bold text-[#00D9FF]">
                Level Up! You reached Level {victorySummary.newLevel}
              </div>
            )}

            {victorySummary.newAchievements.length > 0 && (
              <div className="mt-3 space-y-1.5 rounded-2xl border border-[#FFC857]/30 bg-[#FFC857]/10 p-3 text-xs">
                <div className="font-bold text-[#FFC857]">New Achievements Unlocked</div>
                {victorySummary.newAchievements.map((aid) => {
                  const def = ACHIEVEMENTS.find((a) => a.id === aid);
                  return (
                    <div key={aid} className="flex items-center justify-between text-slate-200">
                      <span>{def?.title || aid}</span>
                      <span className="font-mono-num text-[#FFC857]">+{def?.rewardCoins || 0}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className={`mt-5 grid grid-cols-4 gap-2 rounded-2xl p-3 text-center ${c.surfaceSubtle}`}>
              <div>
                <div className={`text-[10px] ${c.textMuted}`}>Time</div>
                <div className={`mt-0.5 font-mono-num text-sm font-bold ${c.textPrimary}`}>
                  {formatTime(victorySummary.elapsedSeconds)}
                </div>
              </div>
              <div>
                <div className={`text-[10px] ${c.textMuted}`}>Score</div>
                <div className={`mt-0.5 font-mono-num text-sm font-bold ${c.textPrimary}`}>
                  {victorySummary.score}
                </div>
              </div>
              <div>
                <div className={`text-[10px] ${c.textMuted}`}>Mistakes</div>
                <div className={`mt-0.5 font-mono-num text-sm font-bold ${c.textPrimary}`}>
                  {victorySummary.mistakes}
                </div>
              </div>
              <div>
                <div className={`text-[10px] ${c.textMuted}`}>Hints</div>
                <div className={`mt-0.5 font-mono-num text-sm font-bold ${c.textPrimary}`}>
                  {victorySummary.hintsUsed}
                </div>
              </div>
            </div>

            <div className={`mt-4 rounded-2xl p-4 text-xs sm:text-sm space-y-1.5 ${c.surfaceSubtle}`}>
              <div className="flex items-center justify-between font-bold">
                <span className={`flex items-center gap-1.5 ${c.textPrimary}`}>
                  <Coins className="h-4 w-4 text-[#FFC857]" />
                  <span>Rewards Earned</span>
                </span>
                <span className="font-mono-num text-[#FFC857]">
                  +{victorySummary.coinsBreakdown.total} Coins · +{victorySummary.xpEarned} XP
                </span>
              </div>
              <div className={`flex justify-between ${c.textMuted}`}>
                <span>Completion</span>
                <span className="font-mono-num">+{victorySummary.coinsBreakdown.base}</span>
              </div>
              {victorySummary.coinsBreakdown.noMistakes > 0 && (
                <div className={`flex justify-between ${c.textMuted}`}>
                  <span>Zero mistakes bonus</span>
                  <span className="font-mono-num">+{victorySummary.coinsBreakdown.noMistakes}</span>
                </div>
              )}
              {victorySummary.coinsBreakdown.noHints > 0 && (
                <div className={`flex justify-between ${c.textMuted}`}>
                  <span>No hints bonus</span>
                  <span className="font-mono-num">+{victorySummary.coinsBreakdown.noHints}</span>
                </div>
              )}
              {victorySummary.coinsBreakdown.dailyBonus > 0 && (
                <div className={`flex justify-between ${c.textMuted}`}>
                  <span>Daily challenge reward</span>
                  <span className="font-mono-num">+{victorySummary.coinsBreakdown.dailyBonus}</span>
                </div>
              )}
              {victorySummary.coinsBreakdown.streakBonus > 0 && (
                <div className={`flex justify-between ${c.textMuted}`}>
                  <span>Streak bonus</span>
                  <span className="font-mono-num">+{victorySummary.coinsBreakdown.streakBonus}</span>
                </div>
              )}
              {victorySummary.coinsBreakdown.worldBonus > 0 && (
                <div className={`flex justify-between ${c.textMuted}`}>
                  <span>World completion bonus</span>
                  <span className="font-mono-num">+{victorySummary.coinsBreakdown.worldBonus}</span>
                </div>
              )}
            </div>

            {shareFeedback && (
              <p className="mt-3 text-center text-xs font-semibold text-[#00D9FF]">
                {shareFeedback}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onNextPuzzle}
                className={`col-span-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {victorySummary.adventureLevel && victorySummary.adventureLevel < 100
                    ? `Next Level (L${victorySummary.adventureLevel + 1})`
                    : 'Next Puzzle'}
                </span>
              </button>
              <button
                type="button"
                onClick={onRestart}
                className={`h-11 rounded-xl text-sm font-semibold cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
              >
                Replay
              </button>
              <button
                type="button"
                onClick={handleShare}
                className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
              >
                <Share2 className="h-4 w-4" />
                <span>Share Result</span>
              </button>
              <button
                type="button"
                onClick={onReturnHome}
                className={`col-span-2 h-10 rounded-xl text-xs font-semibold cursor-pointer ${c.textMuted} hover:opacity-100`}
              >
                Return to Home
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal (Mistakes or Timeout) */}
      {isLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className={`w-full max-w-md rounded-3xl p-6 text-center ${c.surface}`}>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15">
              {game.lossReason === 'timeout' ? (
                <Timer className="h-6 w-6 text-rose-400" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-rose-400" />
              )}
            </div>
            <h2 className={`font-display text-2xl font-bold ${c.textPrimary}`}>
              {game.lossReason === 'timeout' ? 'Time’s Up!' : 'Mistake Limit Reached'}
            </h2>
            <p className={`mt-2 text-sm ${c.textSecondary}`}>
              {game.lossReason === 'timeout'
                ? 'The Time Attack countdown reached zero before the grid was solved.'
                : `You reached ${settings.mistakeLimit} mistakes on this grid. Use a Second Chance or restart.`}
            </p>

            <div className="mt-6 space-y-2.5">
              {game.lossReason !== 'timeout' && coins >= 20 && (
                <button
                  type="button"
                  onClick={onSecondChance}
                  className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
                >
                  <Coins className="h-4 w-4" />
                  <span>Second Chance (+1 Life · 20 Coins)</span>
                </button>
              )}

              <button
                type="button"
                onClick={onRestart}
                className={`h-11 w-full rounded-xl text-sm font-semibold cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textPrimary}`}
              >
                Restart Puzzle
              </button>

              <button
                type="button"
                onClick={onReturnHome}
                className={`h-10 w-full rounded-xl text-sm font-medium cursor-pointer ${c.textMuted}`}
              >
                Return to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
