import { describe, expect, it } from "vitest";
import { nextIndex, prevIndex } from "./tracks";

describe("track navigation", () => {
  it("wraps forward", () => {
    expect(nextIndex(0, 3)).toBe(1);
    expect(nextIndex(2, 3)).toBe(0);
  });

  it("wraps backward", () => {
    expect(prevIndex(1, 3)).toBe(0);
    expect(prevIndex(0, 3)).toBe(2);
  });
});
