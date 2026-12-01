import { PICTURES } from "./pictures";

/**
 * Colour-by-number pictures, built from pixel art by scripts/paint/build.py (see pictures.ts).
 * grid: one entry per cell, 0 = empty (not painted), n = palette[n - 1].
 */
export type Pattern = { id: string; label: string; width: number; height: number; palette: string[]; grid: number[] };

export const PATTERNS: Pattern[] = PICTURES.map(({ rows, ...picture }) => ({
  ...picture,
  // one base-36 digit per cell
  grid: [...rows.join("")].map((digit) => parseInt(digit, 36)),
}));
