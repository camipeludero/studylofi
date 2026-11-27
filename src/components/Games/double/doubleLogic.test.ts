import { describe, expect, it } from "vitest";
import { bestTile, canMove, newDouble, play, restoreDouble, slide, slideLine, spawn } from "./doubleLogic";

const always = (v: number) => () => v;

describe("double up", () => {
  it("slides and merges a line, each tile once", () => {
    expect(slideLine([2, 2, 4, 0])).toEqual({ line: [4, 4, 0, 0], gained: 4 });
    expect(slideLine([2, 2, 2, 2])).toEqual({ line: [4, 4, 0, 0], gained: 8 });
    expect(slideLine([0, 4, 0, 4])).toEqual({ line: [8, 0, 0, 0], gained: 8 });
    expect(slideLine([2, 4, 8, 16])).toEqual({ line: [2, 4, 8, 16], gained: 0 });
  });

  it("slides the whole board in each direction", () => {
    // prettier-ignore
    const b = [
      2, 0, 0, 2,
      0, 0, 0, 0,
      0, 0, 0, 0,
      2, 0, 0, 0,
    ];
    expect(slide(b, "left").board.slice(0, 4)).toEqual([4, 0, 0, 0]);
    expect(slide(b, "right").board.slice(0, 4)).toEqual([0, 0, 0, 4]);
    const up = slide(b, "up").board;
    expect([up[0], up[12]]).toEqual([4, 0]);
    const down = slide(b, "down").board;
    expect([down[0], down[12], down[15]]).toEqual([0, 4, 2]);
    expect(slide([2, 4, 2, 4, ...Array(12).fill(0)], "left").moved).toBe(false);
  });

  it("adds a 2 (sometimes a 4) in an empty cell", () => {
    expect(spawn([0, 2, 2, 2, ...Array(12).fill(2)], always(0))[0]).toBe(2);
    expect(spawn([0, 2, 2, 2, ...Array(12).fill(2)], always(0.95))[0]).toBe(4);
  });

  it("a new game has two tiles", () => {
    expect(newDouble().board.filter(Boolean)).toHaveLength(2);
  });

  it("a move scores merges; a move that slides nothing changes nothing", () => {
    const g = { board: [2, 2, ...Array(14).fill(0)], score: 10, over: false };
    const next = play(g, "left", always(0.5));
    expect(next.score).toBe(14);
    expect(next.board.filter(Boolean)).toHaveLength(2);
    const stuck = { board: [2, 4, 8, 16, ...Array(12).fill(0)], score: 0, over: false };
    expect(play(stuck, "left")).toBe(stuck);
  });

  it("game over when nothing can move", () => {
    // prettier-ignore
    const full = [
      2, 4, 2, 4,
      4, 2, 4, 2,
      2, 4, 2, 4,
      4, 2, 4, 2,
    ];
    expect(canMove(full)).toBe(false);
    expect(bestTile(full)).toBe(4);
    expect(restoreDouble({ board: full, score: 50 })).toEqual({ board: full, score: 50, over: true });
    expect(restoreDouble({ board: [3, ...Array(15).fill(0)] })).toBeNull();
  });
});
