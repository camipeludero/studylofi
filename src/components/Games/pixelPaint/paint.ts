import type { Pattern } from "./patterns";

/** Painted cell indices (sorted, unique). */
export type Painted = number[];

/** Paints a cell if it belongs to `code`; otherwise returns the same array (paint-by-number never goes wrong). */
export function paintCell(pattern: Pattern, painted: Painted, index: number, code: number): Painted {
  if (pattern.grid[index] !== code || code === 0 || painted.includes(index)) return painted;
  return [...painted, index].sort((a, b) => a - b);
}

/** Cells of `code` still to paint. */
export function remaining(pattern: Pattern, painted: Painted, code: number) {
  const done = new Set(painted);
  return pattern.grid.reduce((n, c, i) => (c === code && !done.has(i) ? n + 1 : n), 0);
}

export const paintableCount = (pattern: Pattern) => pattern.grid.filter((c) => c !== 0).length;

export const isComplete = (pattern: Pattern, painted: Painted) => painted.length >= paintableCount(pattern);

/** Drops indices that aren't paintable (e.g. saved progress from an older version of a picture). */
export const sanitize = (pattern: Pattern, painted: unknown): Painted =>
  Array.isArray(painted)
    ? [...new Set(painted.filter((i): i is number => Number.isInteger(i) && (pattern.grid[i] ?? 0) !== 0))].sort((a, b) => a - b)
    : [];
