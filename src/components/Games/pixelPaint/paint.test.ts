import { describe, expect, it } from "vitest";
import { isComplete, paintableCount, paintCell, remaining, sanitize } from "./paint";
import { PATTERNS, type Pattern } from "./patterns";

const tiny: Pattern = { id: "t", label: "t", width: 3, height: 1, palette: ["#000", "#fff"], grid: [1, 0, 2] };

describe("paint-by-number", () => {
  it("paints only cells of the selected colour", () => {
    expect(paintCell(tiny, [], 0, 1)).toEqual([0]);
    const none: number[] = [];
    expect(paintCell(tiny, none, 0, 2)).toBe(none); // wrong colour
    expect(paintCell(tiny, none, 1, 1)).toBe(none); // empty cell
    const once = [0];
    expect(paintCell(tiny, once, 0, 1)).toBe(once); // already painted
  });

  it("counts what's left per colour and detects completion", () => {
    expect(remaining(tiny, [], 1)).toBe(1);
    expect(remaining(tiny, [0], 1)).toBe(0);
    expect(paintableCount(tiny)).toBe(2);
    expect(isComplete(tiny, [0])).toBe(false);
    expect(isComplete(tiny, [0, 2])).toBe(true);
  });

  it("sanitizes saved progress", () => {
    expect(sanitize(tiny, [2, 2, 1, 7, "x", 0])).toEqual([0, 2]);
    expect(sanitize(tiny, null)).toEqual([]);
  });
});

describe("patterns", () => {
  it("are well-formed pictures with valid colour numbers", () => {
    expect(PATTERNS.length).toBeGreaterThanOrEqual(4);
    for (const p of PATTERNS) {
      expect(p.grid).toHaveLength(p.width * p.height);
      expect(p.palette.every((c) => /^#[0-9a-f]{6}$/.test(c))).toBe(true);
      expect(p.grid.every((c) => c >= 0 && c <= p.palette.length)).toBe(true);
      // every palette colour is used
      p.palette.forEach((_, i) => expect(p.grid).toContain(i + 1));
    }
  });
});
