import { describe, expect, it } from "vitest";
import { addDays, dayKey, weekday, weekStart } from "@/lib/days";
import {
  addHabit,
  archiveHabit,
  canTick,
  cleanHabits,
  isDone,
  isDue,
  mergeHabits,
  moveHabit,
  removeHabit,
  renameHabit,
  setDays,
  streak,
  todayProgress,
  toggleDay,
  visible,
  type Habit,
} from "./habitLogic";

// 2026-11-30 is a Monday
const TODAY = "2026-11-30";
const habit = (over: Partial<Habit> = {}): Habit => ({
  id: "h",
  name: "water",
  days: [],
  start: "2026-11-01",
  order: 0,
  archived: false,
  deleted: false,
  t: 1,
  ticks: {},
  ...over,
});
const doneOn = (...days: string[]) => Object.fromEntries(days.map((d) => [d, { done: true, t: 1 }]));

describe("days", () => {
  it("pads keys and steps across months, years and daylight saving changes", () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    // DST in the US (Mar 8) and EU (Mar 29): still one day per step
    expect(addDays("2026-03-07", 2)).toBe("2026-03-09");
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
    expect(addDays("2026-11-01", -1)).toBe("2026-10-31");
    expect(weekday(TODAY)).toBe(1);
    expect(weekStart(TODAY)).toBe(TODAY);
    expect(weekStart("2026-12-06")).toBe(TODAY); // Sunday ends the week
    expect(weekStart("2026-12-03")).toBe(TODAY);
  });
});

describe("habit edits", () => {
  it("adds trimmed habits at the end, ignores blank names", () => {
    let hs = addHabit([], "  read 20 min ", "a", TODAY, 5);
    hs = addHabit(hs, "   ", "b", TODAY, 5);
    hs = addHabit(hs, "stretch", "c", TODAY, 5);
    expect(hs.map((h) => [h.name, h.order, h.start, h.t])).toEqual([
      ["read 20 min", 0, TODAY, 5],
      ["stretch", 1, TODAY, 5],
    ]);
  });

  it("renames, sets weekdays, archives and stamps the edit time", () => {
    let hs = [habit()];
    hs = renameHabit(hs, "h", "  ", 2);
    expect(hs[0]!.t).toBe(1);
    hs = renameHabit(hs, "h", "tea", 2);
    hs = setDays(hs, "h", [5, 1, 1, 3], 3);
    hs = archiveHabit(hs, "h", true, 4);
    expect(hs[0]).toMatchObject({ name: "tea", days: [1, 3, 5], archived: true, t: 4 });
  });

  it("deleting keeps a tombstone that the views hide", () => {
    const hs = removeHabit([habit({ ticks: doneOn(TODAY) })], "h", 9);
    expect(hs[0]).toMatchObject({ deleted: true, ticks: {}, t: 9 });
    expect(visible(hs)).toEqual([]);
  });

  it("moves among visible habits", () => {
    const hs = [habit({ id: "a", order: 0 }), habit({ id: "gone", order: 1, deleted: true }), habit({ id: "b", order: 2 })];
    expect(visible(moveHabit(hs, "b", 0, 5)).map((h) => h.id)).toEqual(["b", "a"]);
    expect(moveHabit(hs, "a", 0, 5)).toBe(hs);
    const three = [habit({ id: "a", order: 0 }), habit({ id: "b", order: 1 }), habit({ id: "c", order: 2 })];
    const moved = moveHabit(three, "a", 9, 5);
    expect(visible(moved).map((h) => h.id)).toEqual(["b", "c", "a"]);
    expect(moved.every((h) => h.t === 5)).toBe(true);
    expect(moveHabit(three, "c", 1, 5).find((h) => h.id === "a")!.t).toBe(1); // didn't move
  });
});

describe("due days and ticks", () => {
  it("is due from its start, on its weekdays", () => {
    const weekdays = habit({ days: [1, 2, 3, 4, 5], start: "2026-11-25" });
    expect(isDue(weekdays, TODAY)).toBe(true);
    expect(isDue(weekdays, "2026-11-29")).toBe(false); // Sunday
    expect(isDue(weekdays, "2026-11-24")).toBe(false); // before start
  });

  it("ticks today and up to 6 days back, not the future", () => {
    const h = habit();
    expect(canTick(h, TODAY, TODAY)).toBe(true);
    expect(canTick(h, "2026-11-24", TODAY)).toBe(true);
    expect(canTick(h, "2026-11-23", TODAY)).toBe(false);
    expect(canTick(h, "2026-12-01", TODAY)).toBe(false);
  });

  it("can tick days before it was added; that moves the start back", () => {
    const h = habit({ start: TODAY, days: [1, 2, 3, 4, 5, 6] });
    expect(canTick(h, "2026-11-28", TODAY)).toBe(true);
    expect(canTick(h, "2026-11-29", TODAY)).toBe(false); // Sunday isn't one of its days
    const [moved] = toggleDay([h], "h", "2026-11-28", 5, TODAY);
    expect(moved).toMatchObject({ start: "2026-11-28", t: 5 });
    expect(streak(moved!, TODAY)).toBe(1);
  });

  it("toggles a day with a timestamp and drops very old ticks", () => {
    let hs = [habit({ ticks: doneOn("2025-01-01") })];
    hs = toggleDay(hs, "h", TODAY, 7, TODAY);
    expect(hs[0]!.ticks).toEqual({ [TODAY]: { done: true, t: 7 } });
    hs = toggleDay(hs, "h", TODAY, 8, TODAY);
    expect(isDone(hs[0]!, TODAY)).toBe(false);
    expect(hs[0]!.ticks[TODAY]).toEqual({ done: false, t: 8 });
  });
});

describe("streak", () => {
  it("counts days in a row; today not done yet keeps it", () => {
    const h = habit({ ticks: doneOn("2026-11-27", "2026-11-28", "2026-11-29") });
    expect(streak(h, TODAY)).toBe(3);
    expect(streak({ ...h, ticks: { ...h.ticks, ...doneOn(TODAY) } }, TODAY)).toBe(4);
  });

  it("a missed due day breaks it", () => {
    expect(streak(habit({ ticks: doneOn("2026-11-27", "2026-11-29") }), TODAY)).toBe(1);
    expect(streak(habit(), TODAY)).toBe(0);
  });

  it("days it isn't due don't break it", () => {
    // Mon/Wed/Fri: Fri 27, Wed 25, Mon 23 done; weekend skipped
    const h = habit({ days: [1, 3, 5], ticks: doneOn("2026-11-23", "2026-11-25", "2026-11-27") });
    expect(streak(h, TODAY)).toBe(3);
  });

  it("stops at the start day", () => {
    expect(streak(habit({ start: "2026-11-29", ticks: doneOn("2026-11-28", "2026-11-29") }), TODAY)).toBe(1);
  });
});

describe("todayProgress", () => {
  it("counts habits due today, skipping archived and deleted", () => {
    const hs = [
      habit({ id: "a", ticks: doneOn(TODAY) }),
      habit({ id: "b" }),
      habit({ id: "c", days: [0] }),
      habit({ id: "d", archived: true }),
      habit({ id: "e", deleted: true }),
    ];
    expect(todayProgress(hs, TODAY)).toEqual({ done: 1, total: 2 });
  });
});

describe("cleanHabits", () => {
  it("tolerates broken storage", () => {
    expect(cleanHabits(null)).toEqual([]);
    expect(cleanHabits("x")).toEqual([]);
    const [h] = cleanHabits([
      { id: "a", name: 3, days: [1, 9, "2"], ticks: { [TODAY]: { done: true }, bad: { done: true }, x: null } },
      { name: "no id" },
    ]);
    expect(h).toEqual(habit({ id: "a", name: "habit", days: [1], start: "1970-01-01", t: 0, ticks: { [TODAY]: { done: true, t: 0 } } }));
  });
});

describe("mergeHabits", () => {
  it("keeps ticks made on both devices", () => {
    const laptop = [habit({ ticks: { "2026-11-29": { done: true, t: 10 } } })];
    const phone = [habit({ ticks: { [TODAY]: { done: true, t: 20 } } })];
    expect(mergeHabits(laptop, phone)[0]!.ticks).toEqual({
      "2026-11-29": { done: true, t: 10 },
      [TODAY]: { done: true, t: 20 },
    });
  });

  it("the newer tick of the same day wins, so unticks sync too", () => {
    const a = [habit({ ticks: { [TODAY]: { done: true, t: 10 } } })];
    const b = [habit({ ticks: { [TODAY]: { done: false, t: 11 } } })];
    expect(mergeHabits(a, b)[0]!.ticks[TODAY]!.done).toBe(false);
    expect(mergeHabits(b, a)[0]!.ticks[TODAY]!.done).toBe(false);
  });

  it("the newer edit wins and keeps both sides' ticks", () => {
    const a = [habit({ name: "old", t: 1, ticks: doneOn("2026-11-28") })];
    const b = [habit({ name: "new", t: 5, ticks: doneOn("2026-11-29") })];
    const [m] = mergeHabits(a, b);
    expect(m!.name).toBe("new");
    expect(Object.keys(m!.ticks)).toEqual(["2026-11-28", "2026-11-29"]);
  });

  it("habits added on either device are kept; deletes sync", () => {
    const a = [habit({ id: "a" }), habit({ id: "x", order: 1 })];
    const b = [habit({ id: "b", order: 2 }), habit({ id: "x", order: 1, deleted: true, t: 9 })];
    const m = mergeHabits(a, b);
    expect(m.map((h) => h.id)).toEqual(["a", "x", "b"]);
    expect(visible(m).map((h) => h.id)).toEqual(["a", "b"]);
  });

  it("is the same in either order", () => {
    const a = [habit({ id: "a", ticks: doneOn("2026-11-28") }), habit({ id: "b", order: 1 })];
    const b = [habit({ id: "a", name: "z", t: 3, ticks: doneOn(TODAY) })];
    expect(mergeHabits(a, b)).toEqual(mergeHabits(b, a));
  });
});
