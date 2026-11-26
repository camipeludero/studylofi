import { describe, expect, it } from "vitest";
import { GLASS_BOX, SILL, WINDOWS, inArch, inGlass } from "./layout";
import { rng } from "../pixel";

describe("rainy window geometry", () => {
  const [a] = WINDOWS;

  it("arch includes its centre and excludes the rounded corners", () => {
    expect(inArch(a!.cx, a!.top + a!.r, a!)).toBe(true);
    expect(inArch(a!.cx - a!.r + 1, a!.top + 1, a!)).toBe(false);
  });

  it("padding grows the arch (that ring is the frame)", () => {
    const x = a!.cx + a!.r + 1;
    const y = a!.top + a!.r + 10;
    expect(inArch(x, y, a!)).toBe(false);
    expect(inArch(x, y, a!, 3)).toBe(true);
  });

  it("glass stops at the sill and stays inside the rain box", () => {
    expect(inGlass(a!.cx + 4, SILL.y)).toBe(false);
    for (let y = 0; y < SILL.y; y++)
      for (let x = 0; x < 256; x++)
        if (inGlass(x, y)) {
          expect(x).toBeGreaterThanOrEqual(GLASS_BOX.x0);
          expect(x).toBeLessThanOrEqual(GLASS_BOX.x1);
          expect(y).toBeGreaterThanOrEqual(GLASS_BOX.y0);
        }
  });

  it("wall between the two windows is not glass", () => {
    expect(inGlass((WINDOWS[0]!.cx + WINDOWS[1]!.cx) / 2, 60)).toBe(false);
  });
});

describe("rng", () => {
  it("is deterministic per seed, so the art never changes between loads", () => {
    const [x, y] = [rng(5), rng(5)];
    const seqX = Array.from({ length: 5 }, x);
    expect(Array.from({ length: 5 }, y)).toEqual(seqX);
    expect(seqX.every((n) => n >= 0 && n < 1)).toBe(true);
    expect(rng(6)()).not.toBe(seqX[0]);
  });
});
