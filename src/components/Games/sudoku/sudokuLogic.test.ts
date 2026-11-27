import { describe, expect, it } from "vitest";
import {
  CLUES,
  conflicts,
  countSolutions,
  hasMark,
  isSolved,
  makePuzzle,
  PEERS,
  solvedGrid,
  toggleMark,
} from "./sudokuLogic";

/** small seeded random, so puzzles are repeatable in tests */
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

describe("sudoku", () => {
  it("every cell has 20 peers", () => {
    expect(PEERS.every((p) => p.length === 20)).toBe(true);
  });

  it("builds a full valid solution", () => {
    const g = solvedGrid(seeded(7));
    expect(isSolved(g)).toBe(true);
  });

  it.each(["easy", "medium", "hard"] as const)("a %s puzzle has the right clues and exactly one solution", (level) => {
    const { puzzle, solution } = makePuzzle(level, seeded(42));
    expect(puzzle.filter(Boolean).length).toBeGreaterThanOrEqual(CLUES[level]);
    expect(puzzle.filter(Boolean).length).toBeLessThanOrEqual(CLUES[level] + 4);
    expect(countSolutions(puzzle)).toBe(1);
    puzzle.forEach((n, i) => n && expect(n).toBe(solution[i]));
  });

  it("finds repeated numbers in a row, column or box", () => {
    const g = Array(81).fill(0);
    g[0] = 5;
    g[8] = 5; // same row
    g[40] = 3;
    expect([...conflicts(g)].sort((a, b) => a - b)).toEqual([0, 8]);
    expect(isSolved(g)).toBe(false);
  });

  it("pencil marks toggle per number", () => {
    let m = toggleMark(0, 3);
    m = toggleMark(m, 9);
    expect(hasMark(m, 3) && hasMark(m, 9) && !hasMark(m, 1)).toBe(true);
    expect(hasMark(toggleMark(m, 3), 3)).toBe(false);
  });
});
