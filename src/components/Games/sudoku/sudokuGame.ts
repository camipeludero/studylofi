import { hasMark, isSolved, makePuzzle, PEERS, toggleMark, type Grid, type Level, LEVELS } from "./sudokuLogic";

export type SudokuGame = {
  level: Level;
  puzzle: Grid;
  solution: Grid;
  values: Grid;
  /** pencil marks, a 9-bit mask per cell */
  marks: number[];
  selected: number | null;
  pencil: boolean;
  /** seconds played */
  elapsed: number;
  done: boolean;
};

export const SUDOKU_GAME_KEY = "studylofi.sudoku.game";
export const SUDOKU_BEST_KEY = "studylofi.sudoku.best";

export function newSudoku(level: Level, random = Math.random): SudokuGame {
  const { puzzle, solution } = makePuzzle(level, random);
  return {
    level,
    puzzle,
    solution,
    values: [...puzzle],
    marks: Array(81).fill(0),
    selected: null,
    pencil: false,
    elapsed: 0,
    done: false,
  };
}

const isGrid = (v: unknown): v is Grid =>
  Array.isArray(v) && v.length === 81 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= 9);

/** A saved game, if it's intact. */
export function restoreSudoku(v: unknown): SudokuGame | null {
  const g = v as Partial<SudokuGame> | null;
  if (!g || !LEVELS.includes(g.level as Level) || !isGrid(g.puzzle) || !isGrid(g.solution) || !isGrid(g.values))
    return null;
  const marks =
    Array.isArray(g.marks) && g.marks.length === 81
      ? g.marks.map((m) => (Number.isInteger(m) ? m : 0))
      : Array(81).fill(0);
  return {
    level: g.level as Level,
    puzzle: g.puzzle,
    solution: g.solution,
    values: g.values,
    marks,
    selected: null,
    pencil: Boolean(g.pencil),
    elapsed: typeof g.elapsed === "number" && g.elapsed >= 0 ? Math.floor(g.elapsed) : 0,
    done: isSolved(g.values),
  };
}

export const isGiven = (g: SudokuGame, i: number) => g.puzzle[i] !== 0;

/** Type a number in the selected cell: a pencil mark in pencil mode, otherwise the answer. */
export function input(g: SudokuGame, n: number): SudokuGame {
  const i = g.selected;
  if (g.done || i === null || isGiven(g, i)) return g;
  if (g.pencil) {
    if (g.values[i]) return g;
    const marks = [...g.marks];
    marks[i] = toggleMark(marks[i]!, n);
    return { ...g, marks };
  }
  const values = [...g.values];
  values[i] = values[i] === n ? 0 : n;
  const marks = [...g.marks];
  marks[i] = 0;
  // a placed number clears that pencil mark from its row, column and box
  if (values[i]) for (const j of PEERS[i]!) if (hasMark(marks[j]!, n)) marks[j] = toggleMark(marks[j]!, n);
  return { ...g, values, marks, done: isSolved(values) };
}

export function erase(g: SudokuGame): SudokuGame {
  const i = g.selected;
  if (g.done || i === null || isGiven(g, i)) return g;
  const values = [...g.values];
  const marks = [...g.marks];
  values[i] = 0;
  marks[i] = 0;
  return { ...g, values, marks };
}

/** Arrow keys: move the selection, wrapping at the edges. */
export function moveSelection(g: SudokuGame, dx: number, dy: number): SudokuGame {
  const i = g.selected ?? 40;
  const x = ((((i % 9) + dx) % 9) + 9) % 9;
  const y = (((Math.floor(i / 9) + dy) % 9) + 9) % 9;
  return { ...g, selected: y * 9 + x };
}

/** Best (lowest) time per level. */
export type Best = Partial<Record<Level, number>>;
export const recordBest = (best: Best, g: SudokuGame): Best =>
  best[g.level] === undefined || g.elapsed < best[g.level]! ? { ...best, [g.level]: g.elapsed } : best;
