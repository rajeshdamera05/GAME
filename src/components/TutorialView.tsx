import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, Pencil } from 'lucide-react';
import { ThemeConfig } from '../engine/themes';

interface TutorialViewProps {
  theme: ThemeConfig;
  onComplete: () => void;
  onSkip: () => void;
}

const MINI_NAKED_GRID = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 0], // Cell (3,3) must be 1
];

const MINI_HIDDEN_ROW = [
  [1, 0, 3, 4],
  [0, 4, 0, 2],
  [2, 0, 4, 0],
  [4, 2, 0, 0],
];

export const TutorialView: React.FC<TutorialViewProps> = ({
  theme,
  onComplete,
  onSkip,
}) => {
  const c = theme.classes;
  const [step, setStep] = useState(0);
  const [enteredDigit, setEnteredDigit] = useState<number | null>(null);
  const [notesSample, setNotesSample] = useState<number[]>([]);
  const [hintShown, setHintShown] = useState(false);

  const steps = [
    {
      title: '1. The Core Sudoku Rules',
      body: 'Every row, every column, and every outlined box must contain each digit exactly once — no duplicates allowed. In Classic 9×9 Sudoku, digits run 1–9; in Mini 4×4, digits run 1–4.',
      type: 'rules' as const,
    },
    {
      title: '2. Spot a Naked Single & Enter a Number',
      body: 'Look at the highlighted bottom-right cell. Its row already has 4, 3, and 2. Tap the only missing number below to complete the grid!',
      type: 'interactive-single' as const,
    },
    {
      title: '3. Pencil Notes Mode',
      body: 'When multiple digits might fit in a cell, toggle Pencil Mode to jot down small candidate numbers. Placing a final digit automatically clears matching notes in the row, column, and box.',
      type: 'notes' as const,
    },
    {
      title: '4. Hidden Singles',
      body: 'Even if a cell has two candidates, look across its row, column, or box. If a digit has only ONE legal home in that row, it must go there.',
      type: 'hidden' as const,
    },
    {
      title: '5. Smart Logical Hints',
      body: 'Stuck? Press the Hint button (up to 3 per puzzle). GridNova Sudoku explains the actual logical rule — naked single, hidden single, or cage sum deduction — instead of blindly dropping digits.',
      type: 'hint' as const,
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  const toggleNote = (n: number) => {
    setNotesSample((prev) =>
      prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)
    );
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 pb-24 md:pb-10 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className={`font-display text-3xl font-bold tracking-tight ${c.textPrimary}`}>
            Interactive Tutorial
          </h1>
          <p className={`mt-1 text-xs font-mono-num ${c.textMuted}`}>
            Step {step + 1} of {steps.length}
          </p>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${c.surfaceSubtle} ${c.surfaceHover} ${c.textSecondary}`}
        >
          Skip Tutorial
        </button>
      </div>

      {/* Progress dots */}
      <div className="flex gap-1.5">
        {steps.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              idx <= step ? 'bg-[#00D9FF]' : 'bg-slate-500/20'
            }`}
          />
        ))}
      </div>

      <section className={`rounded-3xl p-6 sm:p-7 ${c.surface}`}>
        <h2 className={`font-display text-2xl font-bold ${c.textPrimary}`}>
          {current.title}
        </h2>
        <p className={`mt-2 text-sm sm:text-base leading-relaxed ${c.textSecondary}`}>
          {current.body}
        </p>

        {/* Interactive Demo Surface */}
        <div className="mt-6 flex flex-col items-center gap-5">
          {current.type === 'rules' && (
            <div
              className={`grid aspect-square w-full max-w-[240px] grid-cols-2 grid-rows-2 overflow-hidden rounded-xl border-2 ${c.boardOuterBorder}`}
              style={{ gap: '2px', backgroundColor: theme.gridBoxLineColor }}
            >
              {[0, 1].map((br) =>
                [0, 1].map((bc) => (
                  <div
                    key={`${br}-${bc}`}
                    className="grid grid-cols-2 grid-rows-2"
                    style={{ gap: '1px', backgroundColor: theme.gridCellLineColor }}
                  >
                    {[0, 1].map((lr) =>
                      [0, 1].map((lc) => {
                        const r = br * 2 + lr;
                        const col = bc * 2 + lc;
                        const val = MINI_NAKED_GRID[r][col];
                        return (
                          <div
                            key={`${r}-${col}`}
                            className={`flex aspect-square items-center justify-center font-mono-num text-xl font-bold ${
                              r === 0 ? c.cellBgPeer : col === 0 ? c.cellBgSameNum : c.cellBgDefault
                            } ${c.clueText}`}
                          >
                            {val === 0 ? 1 : val}
                          </div>
                        );
                      })
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {current.type === 'interactive-single' && (
            <>
              <div
                className={`grid aspect-square w-full max-w-[240px] grid-cols-2 grid-rows-2 overflow-hidden rounded-xl border-2 ${c.boardOuterBorder}`}
                style={{ gap: '2px', backgroundColor: theme.gridBoxLineColor }}
              >
                {[0, 1].map((br) =>
                  [0, 1].map((bc) => (
                    <div
                      key={`${br}-${bc}`}
                      className="grid grid-cols-2 grid-rows-2"
                      style={{ gap: '1px', backgroundColor: theme.gridCellLineColor }}
                    >
                      {[0, 1].map((lr) =>
                        [0, 1].map((lc) => {
                          const r = br * 2 + lr;
                          const col = bc * 2 + lc;
                          const val = MINI_NAKED_GRID[r][col];
                          const isTarget = r === 3 && col === 3;
                          const display = isTarget ? enteredDigit || 0 : val;
                          const isCorrect = isTarget && enteredDigit === 1;
                          return (
                            <div
                              key={`${r}-${col}`}
                              className={`flex aspect-square items-center justify-center font-mono-num text-xl font-bold ${
                                isTarget
                                  ? enteredDigit !== null && !isCorrect
                                    ? c.cellBgConflict
                                    : c.cellBgSelected
                                  : r === 3 || col === 3
                                  ? c.cellBgPeer
                                  : c.cellBgDefault
                              }`}
                            >
                              <span
                                className={
                                  isTarget
                                    ? isCorrect
                                      ? c.userText
                                      : c.conflictText
                                    : c.clueText
                                }
                              >
                                {display || ''}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-2.5">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setEnteredDigit(num)}
                    className={`h-12 w-12 rounded-xl font-mono-num text-lg font-bold transition-transform active:scale-95 cursor-pointer ${
                      enteredDigit === num && num === 1
                        ? 'bg-emerald-500 text-slate-950'
                        : c.keypadBg
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              {enteredDigit === 1 && (
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Spot on! 1 completes the row, column, and box.
                </p>
              )}
              {enteredDigit !== null && enteredDigit !== 1 && (
                <p className="text-sm font-medium text-rose-400">
                  {enteredDigit} already appears in row 4. Try another digit!
                </p>
              )}
            </>
          )}

          {current.type === 'notes' && (
            <>
              <div className={`flex h-24 w-24 items-center justify-center rounded-2xl border-2 ${c.boardOuterBorder} ${c.cellBgDefault}`}>
                {notesSample.length === 0 ? (
                  <Pencil className={`h-6 w-6 opacity-35 ${c.noteText}`} />
                ) : (
                  <div className="grid h-full w-full grid-cols-3 grid-rows-3 p-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <span
                        key={n}
                        className={`flex items-center justify-center font-mono-num text-xs font-bold ${
                          notesSample.includes(n) ? c.userText : 'opacity-0'
                        }`}
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {[1, 2, 4, 7, 9].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => toggleNote(n)}
                    className={`h-11 w-11 rounded-xl font-mono-num text-sm font-bold cursor-pointer ${
                      notesSample.includes(n) ? c.accentBg : c.keypadBg
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className={`text-xs ${c.textMuted}`}>
                Tap digits above to toggle small candidate notes inside the sample cell.
              </p>
            </>
          )}

          {current.type === 'hidden' && (
            <>
              <div
                className={`grid aspect-square w-full max-w-[240px] grid-cols-2 grid-rows-2 overflow-hidden rounded-xl border-2 ${c.boardOuterBorder}`}
                style={{ gap: '2px', backgroundColor: theme.gridBoxLineColor }}
              >
                {[0, 1].map((br) =>
                  [0, 1].map((bc) => (
                    <div
                      key={`${br}-${bc}`}
                      className="grid grid-cols-2 grid-rows-2"
                      style={{ gap: '1px', backgroundColor: theme.gridCellLineColor }}
                    >
                      {[0, 1].map((lr) =>
                        [0, 1].map((lc) => {
                          const r = br * 2 + lr;
                          const col = bc * 2 + lc;
                          const val = MINI_HIDDEN_ROW[r][col];
                          const isHiddenHome = r === 0 && col === 1;
                          return (
                            <div
                              key={`${r}-${col}`}
                              className={`flex aspect-square items-center justify-center font-mono-num text-xl font-bold ${
                                isHiddenHome
                                  ? c.cellBgHint
                                  : r === 0
                                  ? c.cellBgPeer
                                  : c.cellBgDefault
                              }`}
                            >
                              <span className={isHiddenHome ? c.userText : c.clueText}>
                                {isHiddenHome ? 2 : val || ''}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ))
                )}
              </div>
              <p className={`text-center text-xs max-w-sm ${c.textSecondary}`}>
                In Row 1, the only empty spot is Row 1, Column 2 — so <strong>2</strong> has no other home in that row!
              </p>
            </>
          )}

          {current.type === 'hint' && (
            <div className="flex flex-col items-center gap-4 text-center">
              <button
                type="button"
                onClick={() => setHintShown(true)}
                className={`inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
              >
                <Lightbulb className="h-4 w-4 text-[#FFC857]" />
                <span>Try Smart Hint</span>
              </button>
              {hintShown && (
                <div className={`max-w-md rounded-2xl p-4 text-left text-xs sm:text-sm ${c.surfaceSubtle}`}>
                  <div className="font-bold text-[#FFC857]">Hidden Single (Column)</div>
                  <p className={`mt-1 ${c.textSecondary}`}>
                    R2C4 = 7 — Column 4 has no other empty cell where 7 can legally be placed.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Step Controls */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t pt-5 border-slate-500/15">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${c.surfaceSubtle} ${c.textPrimary}`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={onComplete}
              className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-6 text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Finish Tutorial</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
              className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-5 text-sm font-semibold cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>
    </main>
  );
};
