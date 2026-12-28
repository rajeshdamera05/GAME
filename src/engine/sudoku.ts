import {
  Difficulty,
  GameMode,
  Grid,
  HintFeedback,
  KillerCage,
  NotesGrid,
} from '../types/sudoku';

// Deterministic PRNG (Mulberry32) for seeded daily and adventure levels
export function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed?: string): () => number {
  if (!seed) {
    return () => Math.random();
  }
  let a = hashString(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

export function createEmptyGrid(size = 9): Grid {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function createEmptyNotes(size = 9): NotesGrid {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => [] as number[])
  );
}

export function cloneNotes(notes: NotesGrid): NotesGrid {
  return notes.map((row) => row.map((cell) => [...cell]));
}

export function getCandidatesGeneric(
  grid: Grid,
  row: number,
  col: number,
  size: number,
  boxRows: number,
  boxCols: number
): number[] {
  if (grid[row][col] !== 0) return [];
  const used = new Set<number>();

  for (let i = 0; i < size; i++) {
    if (grid[row][i] !== 0) used.add(grid[row][i]);
    if (grid[i][col] !== 0) used.add(grid[i][col]);
  }

  const br = Math.floor(row / boxRows) * boxRows;
  const bc = Math.floor(col / boxCols) * boxCols;
  for (let r = br; r < br + boxRows; r++) {
    for (let c = bc; c < bc + boxCols; c++) {
      if (grid[r][c] !== 0) used.add(grid[r][c]);
    }
  }

  const candidates: number[] = [];
  for (let num = 1; num <= size; num++) {
    if (!used.has(num)) candidates.push(num);
  }
  return candidates;
}

export function getCandidates(grid: Grid, row: number, col: number): number[] {
  return getCandidatesGeneric(grid, row, col, 9, 3, 3);
}

function isValidPlacementGeneric(
  grid: Grid,
  row: number,
  col: number,
  num: number,
  size: number,
  boxRows: number,
  boxCols: number
): boolean {
  for (let i = 0; i < size; i++) {
    if (grid[row][i] === num) return false;
    if (grid[i][col] === num) return false;
  }
  const br = Math.floor(row / boxRows) * boxRows;
  const bc = Math.floor(col / boxCols) * boxCols;
  for (let r = br; r < br + boxRows; r++) {
    for (let c = bc; c < bc + boxCols; c++) {
      if (grid[r][c] === num) return false;
    }
  }
  return true;
}

// Generic MRV solver counting solutions up to `limit` (default 2 for uniqueness verification)
export function countSolutionsGeneric(
  board: Grid,
  size: number,
  boxRows: number,
  boxCols: number,
  limit = 2,
  maxSteps = 40000
): number {
  const grid = cloneGrid(board);
  let solutions = 0;
  let steps = 0;

  function solve(): boolean {
    if (++steps > maxSteps) {
      return true;
    }

    let bestRow = -1;
    let bestCol = -1;
    let bestCandidates: number[] | null = null;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === 0) {
          const candidates = getCandidatesGeneric(grid, r, c, size, boxRows, boxCols);
          if (candidates.length === 0) {
            return false;
          }
          if (!bestCandidates || candidates.length < bestCandidates.length) {
            bestRow = r;
            bestCol = c;
            bestCandidates = candidates;
            if (candidates.length === 1) break;
          }
        }
      }
      if (bestCandidates && bestCandidates.length === 1) break;
    }

    if (bestRow === -1) {
      solutions++;
      return solutions >= limit;
    }

    for (const num of bestCandidates!) {
      grid[bestRow][bestCol] = num;
      const shouldStop = solve();
      grid[bestRow][bestCol] = 0;
      if (shouldStop) return true;
    }

    return false;
  }

  solve();
  return solutions;
}

export function countSolutions(board: Grid, limit = 2): number {
  return countSolutionsGeneric(board, 9, 3, 3, limit);
}

export function generateSolvedGridGeneric(
  size: number,
  boxRows: number,
  boxCols: number,
  rng: () => number
): Grid {
  const grid = createEmptyGrid(size);
  const numbers = Array.from({ length: size }, (_, i) => i + 1);

  function fillCell(idx: number): boolean {
    if (idx === size * size) return true;
    const row = Math.floor(idx / size);
    const col = idx % size;
    const shuffled = shuffle(numbers, rng);

    for (const num of shuffled) {
      if (isValidPlacementGeneric(grid, row, col, num, size, boxRows, boxCols)) {
        grid[row][col] = num;
        if (fillCell(idx + 1)) return true;
        grid[row][col] = 0;
      }
    }
    return false;
  }

  fillCell(0);
  return grid;
}

const TARGET_CLUES: Record<Difficulty, { min: number; max: number }> = {
  [Difficulty.EASY]: { min: 42, max: 46 },
  [Difficulty.MEDIUM]: { min: 34, max: 38 },
  [Difficulty.HARD]: { min: 28, max: 31 },
  [Difficulty.EXPERT]: { min: 23, max: 26 },
};

export interface GeneratedPuzzle {
  puzzle: Grid;
  solution: Grid;
}

export function generateSudoku(
  difficulty: Difficulty,
  seed?: string,
  exactTargetClues?: number
): GeneratedPuzzle {
  const rng = createRng(seed);
  const solution = generateSolvedGridGeneric(9, 3, 3, rng);
  const puzzle = cloneGrid(solution);

  const range = TARGET_CLUES[difficulty];
  const targetClues =
    exactTargetClues !== undefined
      ? exactTargetClues
      : range.min + Math.floor(rng() * (range.max - range.min + 1));

  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => i),
    rng
  );

  let cluesRemaining = 81;

  for (const pos of positions) {
    if (cluesRemaining <= targetClues) break;
    const row = Math.floor(pos / 9);
    const col = pos % 9;
    const backup = puzzle[row][col];
    if (backup === 0) continue;

    puzzle[row][col] = 0;

    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[row][col] = backup;
    } else {
      cluesRemaining--;
    }
  }

  return { puzzle, solution };
}

export function getConflictsGeneric(
  grid: Grid,
  size: number,
  boxRows: number,
  boxCols: number,
  cages?: KillerCage[]
): Set<string> {
  const conflicts = new Set<string>();

  // Rows
  for (let r = 0; r < size; r++) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      if (val !== 0) {
        const list = seen.get(val) || [];
        list.push(c);
        seen.set(val, list);
      }
    }
    seen.forEach((cols) => {
      if (cols.length > 1) cols.forEach((c) => conflicts.add(`${r}-${c}`));
    });
  }

  // Columns
  for (let c = 0; c < size; c++) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < size; r++) {
      const val = grid[r][c];
      if (val !== 0) {
        const list = seen.get(val) || [];
        list.push(r);
        seen.set(val, list);
      }
    }
    seen.forEach((rows) => {
      if (rows.length > 1) rows.forEach((r) => conflicts.add(`${r}-${c}`));
    });
  }

  // Regions
  for (let br = 0; br < size; br += boxRows) {
    for (let bc = 0; bc < size; bc += boxCols) {
      const seen = new Map<number, Array<[number, number]>>();
      for (let r = br; r < br + boxRows; r++) {
        for (let c = bc; c < bc + boxCols; c++) {
          const val = grid[r][c];
          if (val !== 0) {
            const list = seen.get(val) || [];
            list.push([r, c]);
            seen.set(val, list);
          }
        }
      }
      seen.forEach((cells) => {
        if (cells.length > 1) cells.forEach(([r, c]) => conflicts.add(`${r}-${c}`));
      });
    }
  }

  // Killer cage uniqueness & sum checks
  if (cages && cages.length > 0) {
    for (const cage of cages) {
      const seen = new Map<number, Array<[number, number]>>();
      let sum = 0;
      let filledCount = 0;
      for (const [r, c] of cage.cells) {
        const val = grid[r][c];
        if (val !== 0) {
          filledCount++;
          sum += val;
          const list = seen.get(val) || [];
          list.push([r, c]);
          seen.set(val, list);
        }
      }
      seen.forEach((cells) => {
        if (cells.length > 1) cells.forEach(([r, c]) => conflicts.add(`${r}-${c}`));
      });
      if (sum > cage.sum || (filledCount === cage.cells.length && sum !== cage.sum)) {
        cage.cells.forEach(([r, c]) => {
          if (grid[r][c] !== 0) conflicts.add(`${r}-${c}`);
        });
      }
    }
  }

  return conflicts;
}

export function getConflicts(grid: Grid): Set<string> {
  return getConflictsGeneric(grid, 9, 3, 3);
}

export function isPuzzleSolved(userGrid: Grid, solution: Grid): boolean {
  const size = solution.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (userGrid[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

export function getDigitCounts(grid: Grid, size = 9): Record<number, number> {
  const counts: Record<number, number> = {};
  for (let d = 1; d <= size; d++) counts[d] = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const val = grid[r][c];
      if (val >= 1 && val <= size) counts[val]++;
    }
  }
  return counts;
}

function getBoxIndex(r: number, c: number, boxRows: number, boxCols: number, size: number): number {
  const boxesPerRow = Math.floor(size / boxCols);
  return Math.floor(r / boxRows) * boxesPerRow + Math.floor(c / boxCols);
}

export function getSmartHint(
  userGrid: Grid,
  solution: Grid,
  initialPuzzle: Grid,
  selectedCell: { row: number; col: number } | null,
  options?: { size?: number; boxRows?: number; boxCols?: number; cages?: KillerCage[] }
): HintFeedback | null {
  const size = options?.size ?? solution.length;
  const boxRows = options?.boxRows ?? (size === 4 ? 2 : size === 6 ? 2 : size === 16 ? 4 : 3);
  const boxCols = options?.boxCols ?? (size === 4 ? 2 : size === 6 ? 3 : size === 16 ? 4 : 3);
  const cages = options?.cages;

  let targetRow = -1;
  let targetCol = -1;

  if (selectedCell) {
    const { row, col } = selectedCell;
    if (
      row >= 0 &&
      row < size &&
      col >= 0 &&
      col < size &&
      initialPuzzle[row][col] === 0 &&
      userGrid[row][col] !== solution[row][col]
    ) {
      targetRow = row;
      targetCol = col;
    }
  }

  if (targetRow === -1) {
    let minCandidates = size + 2;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (initialPuzzle[r][c] === 0 && userGrid[r][c] !== solution[r][c]) {
          const tempGrid = cloneGrid(userGrid);
          tempGrid[r][c] = 0;
          const candidates = getCandidatesGeneric(tempGrid, r, c, size, boxRows, boxCols);
          if (candidates.length < minCandidates) {
            minCandidates = candidates.length;
            targetRow = r;
            targetCol = c;
          }
        }
      }
    }
  }

  if (targetRow === -1) return null;

  const value = solution[targetRow][targetCol];
  const cleanGrid = cloneGrid(userGrid);
  cleanGrid[targetRow][targetCol] = 0;
  const cellCandidates = getCandidatesGeneric(cleanGrid, targetRow, targetCol, size, boxRows, boxCols);

  // 1. Killer cage single-empty deduction
  if (cages && cages.length > 0) {
    const cage = cages.find((cg) =>
      cg.cells.some(([r, c]) => r === targetRow && c === targetCol)
    );
    if (cage) {
      const empties = cage.cells.filter(([r, c]) => cleanGrid[r][c] === 0);
      if (empties.length === 1) {
        const currentSum = cage.cells.reduce((acc, [r, c]) => acc + cleanGrid[r][c], 0);
        if (cage.sum - currentSum === value) {
          return {
            row: targetRow,
            col: targetCol,
            value,
            technique: 'cage-sum',
            label: 'Cage Sum Deduction',
            reason: `This cage must sum to ${cage.sum}. Subtracting the placed digits (${currentSum}) leaves ${value} as the only value.`,
            relatedCells: cage.cells,
          };
        }
      }
    }
  }

  // 2. Naked single
  if (cellCandidates.length === 1 && cellCandidates[0] === value) {
    return {
      row: targetRow,
      col: targetCol,
      value,
      technique: 'naked-single',
      label: 'Naked Single',
      reason: `Every other digit from 1 to ${size} already appears in Row ${targetRow + 1}, Column ${targetCol + 1}, or its ${boxRows}×${boxCols} region, leaving ${value} as the only candidate.`,
    };
  }

  // 3. Hidden single in row
  let uniqueInRow = true;
  for (let c = 0; c < size; c++) {
    if (c !== targetCol && cleanGrid[targetRow][c] === 0) {
      if (getCandidatesGeneric(cleanGrid, targetRow, c, size, boxRows, boxCols).includes(value)) {
        uniqueInRow = false;
        break;
      }
    }
  }
  if (uniqueInRow && cellCandidates.includes(value)) {
    return {
      row: targetRow,
      col: targetCol,
      value,
      technique: 'hidden-single-row',
      label: 'Hidden Single (Row)',
      reason: `Row ${targetRow + 1} has no other empty cell where ${value} can legally be placed.`,
    };
  }

  // 4. Hidden single in column
  let uniqueInCol = true;
  for (let r = 0; r < size; r++) {
    if (r !== targetRow && cleanGrid[r][targetCol] === 0) {
      if (getCandidatesGeneric(cleanGrid, r, targetCol, size, boxRows, boxCols).includes(value)) {
        uniqueInCol = false;
        break;
      }
    }
  }
  if (uniqueInCol && cellCandidates.includes(value)) {
    return {
      row: targetRow,
      col: targetCol,
      value,
      technique: 'hidden-single-col',
      label: 'Hidden Single (Column)',
      reason: `Column ${targetCol + 1} has no other empty cell where ${value} can legally be placed.`,
    };
  }

  // 5. Hidden single in region
  const br = Math.floor(targetRow / boxRows) * boxRows;
  const bc = Math.floor(targetCol / boxCols) * boxCols;
  let uniqueInBox = true;
  for (let r = br; r < br + boxRows; r++) {
    for (let c = bc; c < bc + boxCols; c++) {
      if ((r !== targetRow || c !== targetCol) && cleanGrid[r][c] === 0) {
        if (getCandidatesGeneric(cleanGrid, r, c, size, boxRows, boxCols).includes(value)) {
          uniqueInBox = false;
          break;
        }
      }
    }
    if (!uniqueInBox) break;
  }
  if (uniqueInBox && cellCandidates.includes(value)) {
    const boxNum = getBoxIndex(targetRow, targetCol, boxRows, boxCols, size) + 1;
    return {
      row: targetRow,
      col: targetCol,
      value,
      technique: 'hidden-single-box',
      label: 'Hidden Single (Box)',
      reason: `Region ${boxNum} (${boxRows}×${boxCols}) has no other empty cell that can hold ${value}.`,
    };
  }

  // 6. Candidate elimination check (pointing pair/triple in a peer region removes other candidates)
  if (cellCandidates.includes(value)) {
    const testGrid = cloneGrid(cleanGrid);
    const otherCandidates = cellCandidates.filter((n) => n !== value);
    // Check if removing all other candidates via direct peer scanning explains it
    let eliminatedByPeers = 0;
    for (const cand of otherCandidates) {
      // Check if cand is locked to targetRow or targetCol inside another box
      const candRowLocked = (() => {
        for (let bx = 0; bx < size; bx += boxCols) {
          if (bx === bc) continue;
          const spotsInRow: number[] = [];
          const spotsElsewhere: number[] = [];
          for (let r = br; r < br + boxRows; r++) {
            for (let c = bx; c < bx + boxCols; c++) {
              if (testGrid[r][c] === 0 && getCandidatesGeneric(testGrid, r, c, size, boxRows, boxCols).includes(cand)) {
                if (r === targetRow) spotsInRow.push(c);
                else spotsElsewhere.push(c);
              }
            }
          }
          if (spotsInRow.length >= 2 && spotsElsewhere.length === 0) return true;
        }
        return false;
      })();
      if (candRowLocked) eliminatedByPeers++;
    }
    if (eliminatedByPeers === otherCandidates.length && otherCandidates.length > 0) {
      return {
        row: targetRow,
        col: targetCol,
        value,
        technique: 'candidate-elimination',
        label: 'Candidate Elimination',
        reason: `Locked candidates in adjacent regions eliminate the other options for this cell, leaving ${value}.`,
      };
    }
  }

  // 7. Honest fallback — never invent a fake logical explanation
  return {
    row: targetRow,
    col: targetCol,
    value,
    technique: 'solution-reveal',
    label: 'Solution Reveal',
    reason: `No direct single-step elimination applies to this cell right now, so the confirmed solution digit (${value}) is revealed directly.`,
  };
}

export const DIFFICULTY_META: Record<
  Difficulty,
  {
    label: string;
    subtitle: string;
    baseScore: number;
    baseCoins: number;
    baseXp: number;
    targetParSeconds: number;
  }
> = {
  [Difficulty.EASY]: {
    label: 'Easy',
    subtitle: 'Gentle opening grids for warm-ups and speed runs',
    baseScore: 1000,
    baseCoins: 25,
    baseXp: 60,
    targetParSeconds: 300,
  },
  [Difficulty.MEDIUM]: {
    label: 'Medium',
    subtitle: 'Balanced deductions requiring row and box scanning',
    baseScore: 1800,
    baseCoins: 45,
    baseXp: 110,
    targetParSeconds: 480,
  },
  [Difficulty.HARD]: {
    label: 'Hard',
    subtitle: 'Dense candidate pairs and multi-step eliminations',
    baseScore: 2800,
    baseCoins: 75,
    baseXp: 180,
    targetParSeconds: 720,
  },
  [Difficulty.EXPERT]: {
    label: 'Expert',
    subtitle: 'Minimal clues demanding deep logical chains',
    baseScore: 4200,
    baseCoins: 120,
    baseXp: 280,
    targetParSeconds: 1080,
  },
};

export const MODE_META: Record<
  GameMode,
  {
    label: string;
    shortLabel: string;
    multiplier: number;
  }
> = {
  classic: { label: 'Classic 9×9', shortLabel: 'Classic', multiplier: 1 },
  mini: { label: 'Mini 4×4', shortLabel: 'Mini 4×4', multiplier: 0.45 },
  six: { label: '6×6 Sudoku', shortLabel: '6×6', multiplier: 0.7 },
  killer: { label: 'Killer Sudoku', shortLabel: 'Killer', multiplier: 1.35 },
  hex: { label: '16×16 Sudoku', shortLabel: '16×16', multiplier: 1.8 },
  adventure: { label: 'Adventure Mode', shortLabel: 'Adventure', multiplier: 1.05 },
  'time-attack': { label: 'Time Attack', shortLabel: 'Time Attack', multiplier: 1.25 },
  daily: { label: 'Daily Challenge', shortLabel: 'Daily', multiplier: 1.15 },
};

export function calculateVictoryMetrics(params: {
  mode: GameMode;
  difficulty: Difficulty;
  elapsedSeconds: number;
  timeRemainingSeconds?: number;
  mistakes: number;
  hintsUsed: number;
  currentScore: number;
  isDaily: boolean;
  canClaimDailyReward: boolean;
  newStreak: number;
  completedWorldId?: number | null;
}): {
  finalScore: number;
  stars: 1 | 2 | 3;
  xpEarned: number;
  coinsBreakdown: {
    base: number;
    noMistakes: number;
    noHints: number;
    dailyBonus: number;
    streakBonus: number;
    worldBonus: number;
    total: number;
  };
} {
  const meta = DIFFICULTY_META[params.difficulty];
  const modeInfo = MODE_META[params.mode];
  const par = Math.max(45, Math.round(meta.targetParSeconds * modeInfo.multiplier));

  const timeBonus = Math.max(
    0,
    Math.round(
      params.timeRemainingSeconds !== undefined
        ? params.timeRemainingSeconds * 4
        : (par - params.elapsedSeconds) * 2.5
    )
  );
  const mistakePenalty = params.mistakes * 150;
  const hintPenalty = params.hintsUsed * 200;
  const rawScore =
    Math.round(meta.baseScore * modeInfo.multiplier) +
    timeBonus +
    params.currentScore -
    mistakePenalty -
    hintPenalty;
  const finalScore = Math.max(150, rawScore);

  let stars: 1 | 2 | 3 = 1;
  if (
    params.mistakes === 0 &&
    params.hintsUsed === 0 &&
    params.elapsedSeconds <= par * 1.45
  ) {
    stars = 3;
  } else if (params.mistakes <= 1 && params.hintsUsed <= 1) {
    stars = 2;
  }

  const base = Math.max(10, Math.round(meta.baseCoins * modeInfo.multiplier));
  const noMistakes = params.mistakes === 0 ? 15 : 0;
  const noHints = params.hintsUsed === 0 ? 10 : 0;
  const dailyBonus = params.isDaily && params.canClaimDailyReward ? 50 : 0;
  const streakBonus = params.newStreak >= 2 ? Math.min(30, params.newStreak * 5) : 0;
  const worldBonus = params.completedWorldId ? 250 : 0;

  const xpEarned = Math.round(
    (meta.baseXp * modeInfo.multiplier) +
      (params.mistakes === 0 ? 35 : 0) +
      (params.hintsUsed === 0 ? 20 : 0) +
      (dailyBonus > 0 ? 80 : 0) +
      (worldBonus > 0 ? 200 : 0)
  );

  return {
    finalScore,
    stars,
    xpEarned,
    coinsBreakdown: {
      base,
      noMistakes,
      noHints,
      dailyBonus,
      streakBonus,
      worldBonus,
      total: base + noMistakes + noHints + dailyBonus + streakBonus + worldBonus,
    },
  };
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
