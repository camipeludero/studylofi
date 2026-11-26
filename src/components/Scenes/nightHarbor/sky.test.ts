import { describe, expect, it } from "vitest";
import { HORIZON, MOON, W } from "./layout";
import { createStars } from "./sky";

describe("night harbor stars", () => {
  const stars = createStars();

  it("stay in the sky, above the horizon and on screen", () => {
    for (const s of stars) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThanOrEqual(W);
      expect(s.y).toBeLessThan(HORIZON);
    }
  });

  it("never sit on the moon", () => {
    for (const s of stars) expect(Math.hypot(s.x - MOON.x, s.y - MOON.y)).toBeGreaterThan(MOON.r);
  });

  it("are the same on every load", () => {
    expect(createStars()).toEqual(stars);
  });
});
