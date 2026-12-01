import { describe, expect, it } from "vitest";
import { eventsOn, fromGoogle, monthGrid, shiftMonth } from "./calendarLogic";

describe("calendar", () => {
  it("lays a month out as 6 weeks starting on Monday", () => {
    const days = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(days).toHaveLength(42);
    expect(days[0]).toBe("2026-11-30");
    expect(days[1]).toBe("2026-12-01");
    expect(days.at(-1)).toBe("2027-01-10");
  });

  it("steps months across years", () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
  });

  it("reads Google events: timed, all-day (end is exclusive), untitled; skips cancelled", () => {
    const events = fromGoogle([
      { id: "a", summary: "Standup", start: { dateTime: "2026-12-01T09:30:00" }, end: { dateTime: "2026-12-01T10:00:00" } },
      { id: "b", summary: "Trip", start: { date: "2026-12-01" }, end: { date: "2026-12-04" } },
      { id: "c", start: { date: "2026-12-02" }, end: { date: "2026-12-03" } },
      { id: "d", summary: "Gone", status: "cancelled", start: { date: "2026-12-01" } },
    ]);
    expect(events.map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(events[0]).toMatchObject({ days: ["2026-12-01"], allDay: false });
    expect(events[1]!.days).toEqual(["2026-12-01", "2026-12-02", "2026-12-03"]);
    expect(events[2]).toMatchObject({ title: "(no title)", days: ["2026-12-02"] });
  });

  it("lists a day's events: all-day first, then by time", () => {
    const events = fromGoogle([
      { id: "late", summary: "Late", start: { dateTime: "2026-12-01T18:00:00" } },
      { id: "early", summary: "Early", start: { dateTime: "2026-12-01T08:00:00" } },
      { id: "day", summary: "Holiday", start: { date: "2026-12-01" }, end: { date: "2026-12-02" } },
      { id: "other", summary: "Other", start: { dateTime: "2026-12-02T08:00:00" } },
    ]);
    expect(eventsOn(events, "2026-12-01").map((e) => e.id)).toEqual(["day", "early", "late"]);
  });
});
