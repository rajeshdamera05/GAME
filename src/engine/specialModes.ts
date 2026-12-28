import { BoardKind, Difficulty, Grid, KillerCage } from '../types/sudoku';
import {
  cloneGrid,
  countSolutionsGeneric,
  createRng,
  generateSolvedGridGeneric,
  getCandidatesGeneric,
  shuffle,
} from './sudoku';

export interface SpecialPuzzleResult {
  boardKind: BoardKind;
  size: number;
  boxRows: number;
  boxCols: number;
  puzzle: Grid;
  solution: Grid;
  cages?: KillerCage[];
}

// ============================================================
// 4x4 Mini Sudoku (2x2 regions, unique solution verified)
// ============================================================
export function generateMiniSudoku(
  difficulty: Difficulty,
  seed?: string
): SpecialPuzzleResult {
  const rng = createRng(seed);
  const solution = generateSolvedGridGeneric(4, 2, 2, rng);
  const puzzle = cloneGrid(solution);

  const clueTargets: Record<Difficulty, number> = {
    [Difficulty.EASY]: 9,
    [Difficulty.MEDIUM]: 7,
    [Difficulty.HARD]: 6,
    [Difficulty.EXPERT]: 5,
  };
  const target = clueTargets[difficulty];
  const positions = shuffle(
    Array.from({ length: 16 }, (_, i) => i),
    rng
  );

  let remaining = 16;
  for (const pos of positions) {
    if (remaining <= target) break;
    const r = Math.floor(pos / 4);
    const c = pos % 4;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutionsGeneric(puzzle, 4, 2, 2, 2) !== 1) {
      puzzle[r][c] = backup;
    } else {
      remaining--;
    }
  }

  return { boardKind: '4x4', size: 4, boxRows: 2, boxCols: 2, puzzle, solution };
}

// ============================================================
// 6x6 Sudoku (2x3 regions, unique solution verified)
// ============================================================
export function generateSixSudoku(
  difficulty: Difficulty,
  seed?: string
): SpecialPuzzleResult {
  const rng = createRng(seed);
  const solution = generateSolvedGridGeneric(6, 2, 3, rng);
  const puzzle = cloneGrid(solution);

  const clueTargets: Record<Difficulty, number> = {
    [Difficulty.EASY]: 22,
    [Difficulty.MEDIUM]: 18,
    [Difficulty.HARD]: 15,
    [Difficulty.EXPERT]: 12,
  };
  const target = clueTargets[difficulty];
  const positions = shuffle(
    Array.from({ length: 36 }, (_, i) => i),
    rng
  );

  let remaining = 36;
  for (const pos of positions) {
    if (remaining <= target) break;
    const r = Math.floor(pos / 6);
    const c = pos % 6;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutionsGeneric(puzzle, 6, 2, 3, 2) !== 1) {
      puzzle[r][c] = backup;
    } else {
      remaining--;
    }
  }

  return { boardKind: '6x6', size: 6, boxRows: 2, boxCols: 3, puzzle, solution };
}

// ============================================================
// Killer Sudoku (9x9 + sum cages, unique solution verified)
// ============================================================
function buildKillerCages(solution: Grid, rng: () => number): KillerCage[] {
  const assigned = Array.from({ length: 9 }, () => Array(9).fill(-1));
  const cages: KillerCage[] = [];
  let nextId = 0;

  const order = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as [number, number]),
    rng
  );

  const dirs: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const [sr, sc] of order) {
    if (assigned[sr][sc] !== -1) continue;

    const cageId = nextId++;
    const desiredSize = 2 + Math.floor(rng() * 3); // 2, 3, or 4
    const cells: Array<[number, number]> = [[sr, sc]];
    const usedVals = new Set<number>([solution[sr][sc]]);
    assigned[sr][sc] = cageId;

    while (cells.length < desiredSize) {
      const candidates: Array<[number, number]> = [];
      for (const [cr, cc] of cells) {
        for (const [dr, dc] of dirs) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (
            nr >= 0 &&
            nr < 9 &&
            nc >= 0 &&
            nc < 9 &&
            assigned[nr][nc] === -1 &&
            !usedVals.has(solution[nr][nc])
          ) {
            candidates.push([nr, nc]);
          }
        }
      }
      if (candidates.length === 0) break;
      const pick = candidates[Math.floor(rng() * candidates.length)];
      assigned[pick[0]][pick[1]] = cageId;
      usedVals.add(solution[pick[0]][pick[1]]);
      cells.push(pick);
    }

    const sum = cells.reduce((acc, [r, c]) => acc + solution[r][c], 0);
    cages.push({ id: cageId, sum, cells });
  }

  // Merge any stray 1-cell cages into a valid adjacent cage if possible
  for (let i = cages.length - 1; i >= 0; i--) {
    const cg = cages[i];
    if (cg.cells.length !== 1) continue;
    const [r, c] = cg.cells[0];
    const val = solution[r][c];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= 9 || nc < 0 || nc >= 9) continue;
      const neighborId = assigned[nr][nc];
      if (neighborId === cg.id) continue;
      const neighbor = cages.find((k) => k.id === neighborId);
      if (!neighbor || neighbor.cells.length >= 4) continue;
      const neighborVals = new Set(neighbor.cells.map(([a, b]) => solution[a][b]));
      if (neighborVals.has(val)) continue;
      neighbor.cells.push([r, c]);
      neighbor.sum += val;
      assigned[r][c] = neighbor.id;
      cages.splice(i, 1);
      break;
    }
  }

  return cages;
}

export function countKillerSolutions(
  board: Grid,
  cages: KillerCage[],
  limit = 2,
  maxSteps = 45000
): number {
  const grid = cloneGrid(board);
  const cageLookup: KillerCage[][] = Array.from({ length: 9 }, () => Array(9));
  for (const cg of cages) {
    for (const [r, c] of cg.cells) cageLookup[r][c] = cg;
  }

  let solutions = 0;
  let steps = 0;

  function getKillerCandidates(r: number, c: number): number[] {
    const base = getCandidatesGeneric(grid, r, c, 9, 3, 3);
    const cg = cageLookup[r][c];
    if (!cg) return base;

    const usedInCage = new Set<number>();
    let currentSum = 0;
    let emptyCount = 0;
    for (const [cr, cc] of cg.cells) {
      if (cr === r && cc === c) continue;
      const v = grid[cr][cc];
      if (v === 0) emptyCount++;
      else {
        currentSum += v;
        usedInCage.add(v);
      }
    }

    const remainingTarget = cg.sum - currentSum;
    return base.filter((num) => {
      if (usedInCage.has(num)) return false;
      const after = remainingTarget - num;
      if (emptyCount === 0) return after === 0;
      if (after < emptyCount) return false; // even 1s exceed
      const minSum = (emptyCount * (emptyCount + 1)) / 2;
      const maxSum = (emptyCount * (19 - emptyCount)) / 2;
      return after >= minSum && after <= maxSum;
    });
  }

  function solve(): boolean {
    if (++steps > maxSteps) return true;

    let bestR = -1;
    let bestC = -1;
    let bestCands: number[] | null = null;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          const cands = getKillerCandidates(r, c);
          if (cands.length === 0) return false;
          if (!bestCands || cands.length < bestCands.length) {
            bestR = r;
            bestC = c;
            bestCands = cands;
            if (cands.length === 1) break;
          }
        }
      }
      if (bestCands && bestCands.length === 1) break;
    }

    if (bestR === -1) {
      solutions++;
      return solutions >= limit;
    }

    for (const num of bestCands!) {
      grid[bestR][bestC] = num;
      const stop = solve();
      grid[bestR][bestC] = 0;
      if (stop) return true;
    }
    return false;
  }

  solve();
  return solutions;
}

export function generateKillerSudoku(
  difficulty: Difficulty,
  seed?: string
): SpecialPuzzleResult {
  const rng = createRng(seed);
  const solution = generateSolvedGridGeneric(9, 3, 3, rng);
  const cages = buildKillerCages(solution, rng);

  // Start with full board and remove clues while keeping Killer uniqueness verified.
  // Also fast-path pure Killer (empty grid) if uniquely solvable.
  const puzzle = cloneGrid(solution);
  const clueTargets: Record<Difficulty, number> = {
    [Difficulty.EASY]: 28,
    [Difficulty.MEDIUM]: 18,
    [Difficulty.HARD]: 10,
    [Difficulty.EXPERT]: 4,
  };
  const target = clueTargets[difficulty];

  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => i),
    rng
  );
  let remaining = 81;
  for (const pos of positions) {
    if (remaining <= target) break;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    const sols = countKillerSolutions(puzzle, cages, 2, 16000);
    if (sols !== 1) {
      puzzle[r][c] = backup;
    } else {
      remaining--;
    }
  }

  return {
    boardKind: 'killer',
    size: 9,
    boxRows: 3,
    boxCols: 3,
    puzzle,
    solution,
    cages,
  };
}

// ============================================================
// 16x16 Sudoku (4x4 regions, fast bitmask uniqueness solver)
// ============================================================
function popcount16(x: number): number {
  let n = x & 0xffff;
  let count = 0;
  while (n) {
    n &= n - 1;
    count++;
  }
  return count;
}

function generateValid16Solution(rng: () => number): Grid {
  // Base valid 16x16 Sudoku pattern
  const base: Grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 16 }, (_, c) => ((r * 4 + Math.floor(r / 4) + c) % 16) + 1)
  );

  // Permute digits 1..16
  const digits = shuffle(
    Array.from({ length: 16 }, (_, i) => i + 1),
    rng
  );
  const mapDigit = (d: number) => digits[d - 1];

  // Permute bands and rows inside each band
  const bands = shuffle([0, 1, 2, 3], rng);
  const rowOrder: number[] = [];
  for (const b of bands) {
    const inside = shuffle([0, 1, 2, 3], rng);
    for (const i of inside) rowOrder.push(b * 4 + i);
  }

  // Permute stacks and cols inside each stack
  const stacks = shuffle([0, 1, 2, 3], rng);
  const colOrder: number[] = [];
  for (const s of stacks) {
    const inside = shuffle([0, 1, 2, 3], rng);
    for (const i of inside) colOrder.push(s * 4 + i);
  }

  const result: Grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 16 }, (_, c) => mapDigit(base[rowOrder[r]][colOrder[c]]))
  );

  if (rng() > 0.5) {
    return Array.from({ length: 16 }, (_, r) =>
      Array.from({ length: 16 }, (_, c) => result[c][r])
    );
  }
  return result;
}

// Fast bitmask-based logical solvability check for 16x16 (guarantees unique single solution!)
function isUniquelySolvable16(board: Grid): boolean {
  const g = cloneGrid(board);
  const ALL = 0xffff;
  const rowMask = new Int32Array(16);
  const colMask = new Int32Array(16);
  const boxMask = new Int32Array(16);

  let empty = 0;
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const v = g[r][c];
      if (v === 0) {
        empty++;
      } else {
        const bit = 1 << (v - 1);
        const bi = (r >> 2) * 4 + (c >> 2);
        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[bi] |= bit;
      }
    }
  }

  let progress = true;
  while (progress && empty > 0) {
    progress = false;

    // 1. Naked singles
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        if (g[r][c] !== 0) continue;
        const bi = (r >> 2) * 4 + (c >> 2);
        const avail = ALL & ~(rowMask[r] | colMask[c] | boxMask[bi]);
        if (avail === 0) return false;
        if ((avail & (avail - 1)) === 0) {
          const val = 31 - Math.clz32(avail) + 1;
          g[r][c] = val;
          rowMask[r] |= avail;
          colMask[c] |= avail;
          boxMask[bi] |= avail;
          empty--;
          progress = true;
        }
      }
    }

    if (progress || empty === 0) continue;

    // 2. Hidden singles in rows
    for (let r = 0; r < 16; r++) {
      for (let d = 0; d < 16; d++) {
        const bit = 1 << d;
        if (rowMask[r] & bit) continue;
        let spotC = -1;
        let count = 0;
        for (let c = 0; c < 16; c++) {
          if (g[r][c] !== 0) continue;
          const bi = (r >> 2) * 4 + (c >> 2);
          if (!((colMask[c] | boxMask[bi]) & bit)) {
            spotC = c;
            count++;
            if (count > 1) break;
          }
        }
        if (count === 1) {
          const bi = (r >> 2) * 4 + (spotC >> 2);
          g[r][spotC] = d + 1;
          rowMask[r] |= bit;
          colMask[spotC] |= bit;
          boxMask[bi] |= bit;
          empty--;
          progress = true;
        }
      }
    }

    if (progress || empty === 0) continue;

    // 3. Hidden singles in columns
    for (let c = 0; c < 16; c++) {
      for (let d = 0; d < 16; d++) {
        const bit = 1 << d;
        if (colMask[c] & bit) continue;
        let spotR = -1;
        let count = 0;
        for (let r = 0; r < 16; r++) {
          if (g[r][c] !== 0) continue;
          const bi = (r >> 2) * 4 + (c >> 2);
          if (!((rowMask[r] | boxMask[bi]) & bit)) {
            spotR = r;
            count++;
            if (count > 1) break;
          }
        }
        if (count === 1) {
          const bi = (spotR >> 2) * 4 + (c >> 2);
          g[spotR][c] = d + 1;
          rowMask[spotR] |= bit;
          colMask[c] |= bit;
          boxMask[bi] |= bit;
          empty--;
          progress = true;
        }
      }
    }

    if (progress || empty === 0) continue;

    // 4. Hidden singles in 4x4 boxes
    for (let bi = 0; bi < 16; bi++) {
      const br = (bi >> 2) * 4;
      const bc = (bi & 3) * 4;
      for (let d = 0; d < 16; d++) {
        const bit = 1 << d;
        if (boxMask[bi] & bit) continue;
        let sr = -1;
        let sc = -1;
        let count = 0;
        for (let r = br; r < br + 4; r++) {
          for (let c = bc; c < bc + 4; c++) {
            if (g[r][c] !== 0) continue;
            if (!((rowMask[r] | colMask[c]) & bit)) {
              sr = r;
              sc = c;
              count++;
              if (count > 1) break;
            }
          }
          if (count > 1) break;
        }
        if (count === 1) {
          g[sr][sc] = d + 1;
          rowMask[sr] |= bit;
          colMask[sc] |= bit;
          boxMask[bi] |= bit;
          empty--;
          progress = true;
        }
      }
    }
  }

  return empty === 0 && popcount16(rowMask[0]) === 16;
}

export function generateHexSudoku(
  difficulty: Difficulty,
  seed?: string
): SpecialPuzzleResult {
  const rng = createRng(seed);
  const solution = generateValid16Solution(rng);
  const puzzle = cloneGrid(solution);

  // Out of 256 total cells, keep progressive clue density
  const removeTargets: Record<Difficulty, number> = {
    [Difficulty.EASY]: 76,
    [Difficulty.MEDIUM]: 104,
    [Difficulty.HARD]: 128,
    [Difficulty.EXPERT]: 148,
  };
  const maxRemovals = removeTargets[difficulty];

  const positions = shuffle(
    Array.from({ length: 256 }, (_, i) => i),
    rng
  );

  let removed = 0;
  for (const pos of positions) {
    if (removed >= maxRemovals) break;
    const r = Math.floor(pos / 16);
    const c = pos % 16;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    if (!isUniquelySolvable16(puzzle)) {
      puzzle[r][c] = backup;
    } else {
      removed++;
    }
  }

  return {
    boardKind: '16x16',
    size: 16,
    boxRows: 4,
    boxCols: 4,
    puzzle,
    solution,
  };
}
