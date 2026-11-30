import { describe, expect, it } from "vitest";
import { weekLeft, yearLeft } from "./timeLeft";

describe("time left", () => {
  it("counts the week Monday first", () => {
    expect(weekLeft(new Date(2026, 10, 30))).toEqual({ left: 6, total: 7, done: 1 }); // Monday
    expect(weekLeft(new Date(2026, 11, 6, 23))).toEqual({ left: 0, total: 7, done: 7 }); // Sunday night
  });

  it("counts the year, leap years too", () => {
    expect(yearLeft(new Date(2026, 10, 30))).toEqual({ left: 31, total: 365, done: 334 });
    expect(yearLeft(new Date(2026, 0, 1, 8))).toEqual({ left: 364, total: 365, done: 1 });
    expect(yearLeft(new Date(2028, 11, 31))).toEqual({ left: 0, total: 366, done: 366 });
  });
});
