import { describe, expect, it } from "vitest";
import { GROUND, STALKS, W } from "./layout";

describe("1-bit garden layout", () => {
  it("stalks stand inside the dotted borders, above the soil", () => {
    for (const s of STALKS) {
      expect(s.x).toBeGreaterThan(20);
      expect(s.x).toBeLessThan(W - 20);
      expect(s.top).toBeLessThan(GROUND);
    }
  });

  it("the cottage stalk is the tallest, in the middle", () => {
    const cottage = STALKS.find((s) => s.kind === "cottage")!;
    for (const s of STALKS) expect(cottage.top).toBeLessThanOrEqual(s.top);
    expect(cottage.x).toBe(W / 2);
  });
});
