import { describe, expect, it } from "vitest";
import { H, PEAKS, TOWER, W, meadow, path, range } from "./layout";

describe("hill tower layout", () => {
  it("the path starts off the bottom edge and ends at the tower door", () => {
    expect(path(0).y).toBeGreaterThanOrEqual(H);
    expect(Math.round(path(1).x)).toBe(TOWER.x);
    expect(path(1).y).toBe(TOWER.base);
  });

  it("the tower stands on its knoll", () => {
    expect(Math.abs(meadow(TOWER.x) - TOWER.base)).toBeLessThan(5);
  });

  it("the snowy peak is the highest point of the range", () => {
    const top = Math.min(...Array.from({ length: W }, (_, x) => range(x)));
    const snowy = PEAKS.reduce((a, b) => (b[1] < a[1] ? b : a));
    expect(Math.abs(range(snowy[0]) - top)).toBeLessThan(2);
  });
});
