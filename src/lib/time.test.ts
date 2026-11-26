import { describe, expect, it } from "vitest";
import { formatCountdown } from "./time";

describe("formatCountdown", () => {
  it("pads minutes and seconds", () => {
    expect(formatCountdown(65)).toBe("01:05");
  });

  it("handles 25 minutes", () => {
    expect(formatCountdown(1500)).toBe("25:00");
  });

  it("supports more than 99 minutes", () => {
    expect(formatCountdown(6000)).toBe("100:00");
  });

  it("clamps negatives to zero", () => {
    expect(formatCountdown(-3)).toBe("00:00");
  });
});
