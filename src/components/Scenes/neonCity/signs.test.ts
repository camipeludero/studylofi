import { describe, expect, it } from "vitest";
import { rng } from "../pixel";
import { glyph } from "./signs";

const bitCount = (n: number) => n.toString(2).split("").filter((b) => b === "1").length;

describe("neon sign glyphs", () => {
  it("fit a 3x3 grid and are neither too sparse nor solid", () => {
    const r = rng(1);
    for (let i = 0; i < 200; i++) {
      const g = glyph(r);
      expect(g).toBeLessThan(512);
      expect(bitCount(g)).toBeGreaterThanOrEqual(4);
      expect(bitCount(g)).toBeLessThanOrEqual(7);
    }
  });

  it("are deterministic per seed", () => {
    const [a, b] = [rng(3), rng(3)];
    expect(Array.from({ length: 10 }, () => glyph(a))).toEqual(Array.from({ length: 10 }, () => glyph(b)));
  });
});
