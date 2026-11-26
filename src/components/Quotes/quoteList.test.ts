import { describe, expect, it } from "vitest";
import { dailyIndex, QUOTES } from "./quoteList";

describe("dailyIndex", () => {
  it("is stable through a day", () => {
    const morning = new Date(2026, 10, 26, 0, 1);
    const night = new Date(2026, 10, 26, 23, 59);
    expect(dailyIndex(morning)).toBe(dailyIndex(night));
  });

  it("changes from one day to the next", () => {
    expect(dailyIndex(new Date(2026, 10, 26, 12))).not.toBe(dailyIndex(new Date(2026, 10, 27, 12)));
  });

  it("stays in range and visits every quote over a cycle", () => {
    const seen = new Set<number>();
    for (let d = 0; d < QUOTES.length; d++) {
      const i = dailyIndex(new Date(2026, 0, 1 + d, 12));
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(QUOTES.length);
      seen.add(i);
    }
    expect(seen.size).toBe(QUOTES.length);
  });
});
