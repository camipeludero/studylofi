import { describe, expect, it } from "vitest";
import { formatClock, formatCountdown, formatDuration } from "./time";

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

describe("formatClock", () => {
  it("formats hours and minutes", () => {
    expect(formatClock(new Date(2026, 0, 1, 11, 22), "en-US")).toBe("11:22 AM");
  });
});

describe("formatDuration", () => {
  it("formats minutes and hours", () => {
    expect(formatDuration(5)).toBe("0:05");
    expect(formatDuration(245.9)).toBe("4:05");
    expect(formatDuration(3723)).toBe("1:02:03");
  });
});
