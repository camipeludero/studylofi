import { describe, expect, it } from "vitest";
import { erase, input, moveSelection, newSudoku, recordBest, restoreSudoku, type SudokuGame } from "./sudokuGame";

function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
const game = () => newSudoku("easy", seeded(3));
const emptyCell = (g: SudokuGame) => g.puzzle.findIndex((n) => n === 0);
const givenCell = (g: SudokuGame) => g.puzzle.findIndex((n) => n !== 0);

describe("sudoku game", () => {
  it("types an answer, and typing it again clears it", () => {
    let g = { ...game(), selected: null as number | null };
    const i = emptyCell(g);
    g = input({ ...g, selected: i }, 4);
    expect(g.values[i]).toBe(4);
    expect(input(g, 4).values[i]).toBe(0);
  });

  it("givens can't be changed", () => {
    const g = game();
    const i = givenCell(g);
    const sel = { ...g, selected: i };
    expect(input(sel, 1)).toBe(sel);
    expect(erase(sel)).toBe(sel);
  });

  it("pencil marks toggle, and a placed number clears matching marks around it", () => {
    let g = game();
    const i = emptyCell(g);
    const peer = g.puzzle.findIndex((n, j) => n === 0 && j !== i && Math.floor(j / 9) === Math.floor(i / 9));
    g = input({ ...g, pencil: true, selected: peer }, 7);
    expect(g.marks[peer]).toBe(1 << 6);
    g = input({ ...g, pencil: false, selected: i }, 7);
    expect(g.marks[peer]).toBe(0);
  });

  it("filling in the solution finishes the puzzle", () => {
    let g = game();
    g.puzzle.forEach((n, i) => {
      if (!n) g = input({ ...g, selected: i }, g.solution[i]!);
    });
    expect(g.done).toBe(true);
  });

  it("arrow keys wrap around the board", () => {
    const g = { ...game(), selected: 0 };
    expect(moveSelection(g, -1, 0).selected).toBe(8);
    expect(moveSelection(g, 0, -1).selected).toBe(72);
    expect(moveSelection({ ...g, selected: null }, 1, 0).selected).toBe(41);
  });

  it("keeps the best time per level", () => {
    const g = { ...game(), elapsed: 300 };
    expect(recordBest({}, g)).toEqual({ easy: 300 });
    expect(recordBest({ easy: 200 }, g)).toEqual({ easy: 200 });
    expect(recordBest({ easy: 400 }, g)).toEqual({ easy: 300 });
  });

  it("restores a saved game and rejects broken ones", () => {
    const g = game();
    expect(restoreSudoku(JSON.parse(JSON.stringify(g)))?.values).toEqual(g.values);
    expect(restoreSudoku({ ...g, values: [1, 2] })).toBeNull();
    expect(restoreSudoku(null)).toBeNull();
  });
});
