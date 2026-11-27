/** 9×9 sudoku: cells are 0 (empty) or 1–9, row by row. */
export type Grid = number[];
export type Level = "easy" | "medium" | "hard";
export const LEVELS: Level[] = ["easy", "medium", "hard"];
/** givens left on the board */
export const CLUES: Record<Level, number> = { easy: 40, medium: 32, hard: 26 };

const rowOf = (i: number) => Math.floor(i / 9);
const colOf = (i: number) => i % 9;
const boxOf = (i: number) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

/** The 20 cells that share a row, column or box with cell i. */
export const PEERS: number[][] = Array.from({ length: 81 }, (_, i) =>
  Array.from({ length: 81 }, (_, j) => j).filter(
    (j) => j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i)),
  ),
);

const canPlace = (g: Grid, i: number, n: number) => PEERS[i]!.every((j) => g[j] !== n);

function shuffled(random: () => number) {
  const a = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Counts solutions (stops at `limit`), filling the emptiest-choice cell first. */
export function countSolutions(grid: Grid, limit = 2): number {
  const g = [...grid];
  let found = 0;
  const solve = (): boolean => {
    let best = -1;
    let options: number[] = [];
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const opts = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => canPlace(g, i, n));
      if (opts.length === 0) return false;
      if (best < 0 || opts.length < options.length) [best, options] = [i, opts];
      if (opts.length === 1) break;
    }
    if (best < 0) return ++found >= limit;
    for (const n of options) {
      g[best] = n;
      if (solve()) return true;
    }
    g[best] = 0;
    return false;
  };
  solve();
  return found;
}

/** A full, valid random solution. */
export function solvedGrid(random = Math.random): Grid {
  const g: Grid = Array(81).fill(0);
  const fill = (i: number): boolean => {
    if (i === 81) return true;
    for (const n of shuffled(random)) {
      if (!canPlace(g, i, n)) continue;
      g[i] = n;
      if (fill(i + 1)) return true;
    }
    g[i] = 0;
    return false;
  };
  fill(0);
  return g;
}

/** Remove numbers in random order, keeping only removals that leave exactly one solution. */
export function makePuzzle(level: Level, random = Math.random): { puzzle: Grid; solution: Grid } {
  const solution = solvedGrid(random);
  const puzzle = [...solution];
  const order = Array.from({ length: 81 }, (_, i) => i).sort(() => random() - 0.5);
  let clues = 81;
  for (const i of order) {
    if (clues <= CLUES[level]) break;
    const keep = puzzle[i]!;
    puzzle[i] = 0;
    if (countSolutions(puzzle) === 1) clues--;
    else puzzle[i] = keep;
  }
  return { puzzle, solution };
}

/** Cells whose number repeats in their row, column or box. */
export function conflicts(g: Grid): Set<number> {
  const bad = new Set<number>();
  g.forEach((n, i) => {
    if (n && PEERS[i]!.some((j) => g[j] === n)) bad.add(i);
  });
  return bad;
}

export const isSolved = (g: Grid) => g.every((n) => n > 0) && conflicts(g).size === 0;

/** Pencil marks as a 9-bit mask per cell. */
export const toggleMark = (mask: number, n: number) => mask ^ (1 << (n - 1));
export const hasMark = (mask: number, n: number) => (mask & (1 << (n - 1))) !== 0;
