import { describe, expect, it } from "vitest";
import { formatClock, formatCountdown, formatDate, formatDuration } from "./time";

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
    expect(formatClock(new Date(2026, 0, 1, 11, 22), { locale: "en-US" })).toBe("11:22 AM");
  });

  it("supports 24h and seconds", () => {
    const d = new Date(2026, 0, 1, 23, 5, 9);
    expect(formatClock(d, { hour12: false, locale: "en-US" })).toBe("23:05");
    expect(formatClock(d, { hour12: true, locale: "en-US" })).toBe("11:05 PM");
    expect(formatClock(d, { hour12: false, seconds: true, locale: "en-US" })).toBe("23:05:09");
  });

  it("formats the date", () => {
    const d = new Date(2026, 10, 26);
    expect(formatDate(d, "short", "en-US")).toBe("Thu, Nov 26");
    expect(formatDate(d, "long", "en-US")).toBe("Thursday, November 26");
    expect(formatDate(d, "mdy")).toBe("11/26/2026");
    expect(formatDate(d, "dmy")).toBe("26/11/2026");
    expect(formatDate(new Date(2026, 0, 5), "iso")).toBe("2026-01-05");
  });
});

describe("formatDuration", () => {
  it("formats minutes and hours", () => {
    expect(formatDuration(5)).toBe("0:05");
    expect(formatDuration(245.9)).toBe("4:05");
    expect(formatDuration(3723)).toBe("1:02:03");
  });
});
