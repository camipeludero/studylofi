import { describe, expect, it } from "vitest";
import { bayer, ramp } from "./pixel";

const RAMP = ["#000000", "#555555", "#aaaaaa", "#ffffff"];

describe("bayer", () => {
  it("covers 16 distinct thresholds in (0, 1) and tiles every 4px", () => {
    const seen = new Set<number>();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) seen.add(bayer(x, y));
    expect(seen.size).toBe(16);
    for (const v of seen) expect(v > 0 && v < 1).toBe(true);
    expect(bayer(5, 6)).toBe(bayer(1, 2));
  });
});

describe("ramp", () => {
  it("only ever returns palette colours", () => {
    for (let i = 0; i <= 100; i++) for (let x = 0; x < 4; x++) expect(RAMP).toContain(ramp(RAMP, i / 100, x, i));
  });

  it("keeps band centres solid and only dithers the seams", () => {
    // t at the middle of band 1 is solid band 1 for every pixel
    const mid = (1 + 0.25) / (RAMP.length - 1);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) expect(ramp(RAMP, mid, x, y)).toBe(RAMP[1]);
    // exactly on a seam, both neighbours appear
    const seam = new Set<string>();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) seam.add(ramp(RAMP, 1.5 / 3, x, y));
    expect([...seam].sort()).toEqual([RAMP[1], RAMP[2]].sort());
  });

  it("clamps out-of-range t to the ends", () => {
    expect(ramp(RAMP, -1, 0, 0)).toBe(RAMP[0]);
    expect(ramp(RAMP, 2, 0, 0)).toBe(RAMP[3]);
  });
});
