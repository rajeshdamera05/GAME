import React, { useMemo } from 'react';
import { AlertCircle, Pause, Play } from 'lucide-react';
import { Grid, KillerCage, NotesGrid, NumberSizeOption } from '../types/sudoku';
import { ThemeConfig } from '../engine/themes';

interface SudokuBoardProps {
  size: number;
  boxRows: number;
  boxCols: number;
  initialPuzzle: Grid;
  userGrid: Grid;
  solution: Grid;
  notes: NotesGrid;
  cages?: KillerCage[];
  conflicts: Set<string>;
  selectedCell: { row: number; col: number } | null;
  highlightedNumber: number | null;
  hintCell: { row: number; col: number } | null;
  hintRelatedCells?: Array<[number, number]>;
  lastAnimatedCell: { row: number; col: number; type: 'pop' | 'shake'; key: number } | null;
  celebratingDigit: number | null;
  highlightPeers: boolean;
  highlightSameNumbers: boolean;
  numberSize: NumberSizeOption;
  zoom: number;
  isPaused: boolean;
  isWon: boolean;
  highContrast?: boolean;
  theme: ThemeConfig;
  onSelectCell: (row: number, col: number) => void;
  onResume: () => void;
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({
  size,
  boxRows,
  boxCols,
  initialPuzzle,
  userGrid,
  solution,
  notes,
  cages,
  conflicts,
  selectedCell,
  highlightedNumber,
  hintCell,
  hintRelatedCells,
  lastAnimatedCell,
  celebratingDigit,
  highlightPeers,
  highlightSameNumbers,
  numberSize,
  zoom,
  isPaused,
  isWon,
  highContrast = false,
  theme,
  onSelectCell,
  onResume,
}) => {
  const c = theme.classes;

  // Build quick Killer cage membership lookup and top-left label cell
  const cageMeta = useMemo(() => {
    if (!cages || cages.length === 0) return null;
    const cellToCage = new Map<string, number>();
    const labelMap = new Map<string, number>();

    for (const cage of cages) {
      let topRow = 999;
      let leftCol = 999;
      for (const [r, col] of cage.cells) {
        cellToCage.set(`${r}-${col}`, cage.id);
        if (r < topRow || (r === topRow && col < leftCol)) {
          topRow = r;
          leftCol = col;
        }
      }
      labelMap.set(`${topRow}-${leftCol}`, cage.sum);
    }

    return { cellToCage, labelMap };
  }, [cages]);

  const relatedSet = useMemo(() => {
    const s = new Set<string>();
    if (hintRelatedCells) {
      hintRelatedCells.forEach(([r, col]) => s.add(`${r}-${col}`));
    }
    return s;
  }, [hintRelatedCells]);

  const activeDigit =
    highlightedNumber !== null
      ? highlightedNumber
      : selectedCell && userGrid[selectedCell.row]?.[selectedCell.col] !== 0
      ? userGrid[selectedCell.row][selectedCell.col]
      : null;

  const isHex = size === 16;
  const maxWidthClass =
    size === 4
      ? 'max-w-[340px]'
      : size === 6
      ? 'max-w-[420px]'
      : isHex
      ? 'max-w-full'
      : 'max-w-[500px]';

  const digitSizeClass = (() => {
    if (size === 4) {
      return numberSize === 'xl'
        ? 'text-[40px] sm:text-[46px]'
        : numberSize === 'large'
        ? 'text-[34px] sm:text-[40px]'
        : 'text-[28px] sm:text-[34px]';
    }
    if (size === 6) {
      return numberSize === 'xl'
        ? 'text-[34px] sm:text-[38px]'
        : numberSize === 'large'
        ? 'text-[29px] sm:text-[34px]'
        : 'text-[24px] sm:text-[29px]';
    }
    if (isHex) {
      return numberSize === 'xl'
        ? 'text-[14px] sm:text-[16px]'
        : numberSize === 'large'
        ? 'text-[12px] sm:text-[14px]'
        : 'text-[10px] sm:text-[12px]';
    }
    return numberSize === 'xl'
      ? 'text-[28px] sm:text-[32px]'
      : numberSize === 'large'
      ? 'text-[25px] sm:text-[29px]'
      : 'text-[21px] sm:text-[25px]';
  })();

  const noteColsClass =
    size === 4
      ? 'grid-cols-2 grid-rows-2'
      : size === 6
      ? 'grid-cols-3 grid-rows-2'
      : isHex
      ? 'grid-cols-4 grid-rows-4'
      : 'grid-cols-3 grid-rows-3';

  const numBoxRows = size / boxRows;
  const numBoxCols = size / boxCols;
  const boxGapPx = highContrast ? 3 : 2;
  const cellGapPx = 1;

  const boxLineColor = highContrast
    ? theme.isDark
      ? '#F4F7FF'
      : '#020617'
    : theme.gridBoxLineColor;

  const cellLineColor = highContrast
    ? theme.isDark
      ? '#F4F7FF'
      : '#020617'
    : theme.gridCellLineColor;

  const boardStyle: React.CSSProperties = isHex
    ? {
        width: `${Math.round(520 * zoom)}px`,
        height: `${Math.round(520 * zoom)}px`,
        gridTemplateColumns: `repeat(${numBoxCols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${numBoxRows}, minmax(0, 1fr))`,
        gap: `${boxGapPx}px`,
        backgroundColor: boxLineColor,
      }
    : {
        gridTemplateColumns: `repeat(${numBoxCols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${numBoxRows}, minmax(0, 1fr))`,
        gap: `${boxGapPx}px`,
        backgroundColor: boxLineColor,
      };

  const renderCell = (r: number, col: number) => {
    const val = userGrid[r][col];
    const isClue = initialPuzzle[r][col] !== 0;
    const isSelected = selectedCell?.row === r && selectedCell?.col === col;
    const isSameBox =
      selectedCell !== null &&
      Math.floor(selectedCell.row / boxRows) === Math.floor(r / boxRows) &&
      Math.floor(selectedCell.col / boxCols) === Math.floor(col / boxCols);
    const isPeer =
      selectedCell !== null &&
      !isSelected &&
      (selectedCell.row === r || selectedCell.col === col || isSameBox);
    const isSameNumber =
      highlightSameNumbers &&
      activeDigit !== null &&
      val === activeDigit &&
      val !== 0 &&
      !isSelected;
    const isRuleConflict = conflicts.has(`${r}-${col}`);
    const isWrongEntry = !isClue && val !== 0 && val !== solution[r][col];
    const hasError = isRuleConflict || isWrongEntry;
    const isHinted =
      hintCell !== null && hintCell.row === r && hintCell.col === col;
    const isRelatedHint = relatedSet.has(`${r}-${col}`);

    const altBoxTint =
      (Math.floor(r / boxRows) + Math.floor(col / boxCols)) % 2 === 1;

    let cellBg = altBoxTint ? c.cellBgAltBox : c.cellBgDefault;
    if (highlightPeers && isPeer) cellBg = c.cellBgPeer;
    if (isSameNumber) cellBg = c.cellBgSameNum;
    if (isRelatedHint || isHinted) cellBg = c.cellBgHint;
    if (hasError) cellBg = c.cellBgConflict;
    if (isSelected) cellBg = c.cellBgSelected;

    const animClass =
      lastAnimatedCell && lastAnimatedCell.row === r && lastAnimatedCell.col === col
        ? lastAnimatedCell.type === 'pop'
          ? 'animate-cell-pop'
          : 'animate-cell-shake'
        : celebratingDigit !== null && val === celebratingDigit
        ? 'animate-digit-celebrate'
        : isWon
        ? 'animate-victory-wave'
        : '';

    const cellNotes = notes[r]?.[col] || [];

    // Killer cage dashed inset borders
    let cageBorderClasses: React.ReactNode = null;
    let cageLabel: number | undefined;
    if (cageMeta) {
      const cid = cageMeta.cellToCage.get(`${r}-${col}`);
      cageLabel = cageMeta.labelMap.get(`${r}-${col}`);
      if (cid !== undefined) {
        const topSame = cageMeta.cellToCage.get(`${r - 1}-${col}`) === cid;
        const bottomSame = cageMeta.cellToCage.get(`${r + 1}-${col}`) === cid;
        const leftSame = cageMeta.cellToCage.get(`${r}-${col - 1}`) === cid;
        const rightSame = cageMeta.cellToCage.get(`${r}-${col + 1}`) === cid;
        cageBorderClasses = (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-[2px] border-dashed ${c.cageStroke} ${
              !topSame ? 'border-t' : ''
            } ${!bottomSame ? 'border-b' : ''} ${!leftSame ? 'border-l' : ''} ${
              !rightSame ? 'border-r' : ''
            }`}
          />
        );
      }
    }

    return (
      <button
        key={`${r}-${col}-${
          lastAnimatedCell?.row === r && lastAnimatedCell?.col === col
            ? lastAnimatedCell.key
            : 's'
        }`}
        type="button"
        role="gridcell"
        aria-label={`Row ${r + 1}, Column ${col + 1}${
          val !== 0 ? `, Value ${val}` : ', Empty'
        }${isClue ? ', Fixed clue' : ''}${hasError ? ', Conflict' : ''}`}
        aria-selected={isSelected}
        onClick={() => onSelectCell(r, col)}
        className={`relative flex h-full w-full min-h-0 min-w-0 items-center justify-center border-0 p-0 transition-colors duration-100 focus:outline-none cursor-pointer ${cellBg}`}
      >
        {!isPaused && cageBorderClasses}
        {!isPaused && cageLabel !== undefined && (
          <span
            className={`pointer-events-none absolute top-[2px] left-[3px] z-[1] rounded-[2px] px-[2px] font-mono-num text-[9px] font-bold leading-none ${c.cageLabelBg} ${c.cageLabelText}`}
          >
            {cageLabel}
          </span>
        )}

        {!isPaused && val !== 0 && (
          <span
            className={`font-mono-num leading-none tracking-tight ${digitSizeClass} ${animClass} ${
              hasError ? c.conflictText : isClue ? c.clueText : c.userText
            }`}
          >
            {val}
          </span>
        )}

        {!isPaused && val !== 0 && hasError && !isHex && (
          <AlertCircle
            className="absolute top-0.5 right-0.5 h-2.5 w-2.5 text-rose-500"
            aria-hidden="true"
          />
        )}

        {!isPaused && val === 0 && cellNotes.length > 0 && (
          <div className={`grid h-full w-full p-[2px] ${noteColsClass}`}>
            {Array.from({ length: size }, (_, idx) => idx + 1).map((n) => (
              <span
                key={n}
                className={`flex items-center justify-center font-mono-num font-medium leading-none ${
                  isHex ? 'text-[5px]' : 'text-[8px] sm:text-[10px]'
                } ${
                  cellNotes.includes(n)
                    ? activeDigit === n && highlightSameNumbers
                      ? `${c.accentText} font-bold`
                      : c.noteText
                    : 'opacity-0'
                }`}
              >
                {n}
              </span>
            ))}
          </div>
        )}
      </button>
    );
  };

  const renderBoxes = () => {
    const boxes: React.ReactNode[] = [];
    for (let br = 0; br < numBoxRows; br++) {
      for (let bc = 0; bc < numBoxCols; bc++) {
        const boxCells: React.ReactNode[] = [];
        for (let lr = 0; lr < boxRows; lr++) {
          for (let lc = 0; lc < boxCols; lc++) {
            boxCells.push(renderCell(br * boxRows + lr, bc * boxCols + lc));
          }
        }
        boxes.push(
          <div
            key={`box-${br}-${bc}`}
            className="grid h-full w-full min-h-0 min-w-0"
            style={{
              gridTemplateColumns: `repeat(${boxCols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${boxRows}, minmax(0, 1fr))`,
              gap: `${cellGapPx}px`,
              backgroundColor: cellLineColor,
            }}
          >
            {boxCells}
          </div>
        );
      }
    }
    return boxes;
  };

  return (
    <div className={`relative w-full mx-auto select-none ${maxWidthClass}`}>
      <div
        className={`w-full overflow-auto rounded-xl transition-colors ${c.boardFrame} ${
          isHex ? 'max-h-[68vh]' : 'aspect-square overflow-hidden'
        }`}
      >
        <div
          role="grid"
          aria-label={`${size} by ${size} Sudoku board`}
          className={`grid ${isHex ? '' : 'h-full w-full'}`}
          style={boardStyle}
        >
          {renderBoxes()}
        </div>
      </div>

      {/* Pause Overlay */}
      {isPaused && (
        <div
          className={`absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl backdrop-blur-md ${
            theme.isDark ? 'bg-[#071426]/92' : 'bg-white/95'
          }`}
        >
          <div className="flex flex-col items-center px-6 text-center">
            <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${c.surfaceSubtle}`}>
              <Pause className={`h-7 w-7 ${c.accentText}`} />
            </div>
            <h3 className={`font-display text-2xl font-bold ${c.textPrimary}`}>
              Game Paused
            </h3>
            <p className={`mt-1.5 text-sm ${c.textSecondary}`}>
              Timer is stopped. Resume whenever you are ready.
            </p>
            <button
              type="button"
              onClick={onResume}
              className={`mt-6 inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold transition-colors cursor-pointer ${c.accentBg} ${c.accentBgHover}`}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume Puzzle</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
