import { addDays, weekday } from "@/lib/days";

/** One day's tick; `t` (ms) lets two devices merge ticks day by day. */
export type Tick = { done: boolean; t: number };

export type Habit = {
  id: string;
  name: string;
  /** weekdays it's due (0 = Sunday); empty = every day */
  days: number[];
  /** first day it counts (YYYY-MM-DD) */
  start: string;
  order: number;
  archived: boolean;
  /** kept as a tombstone so a delete syncs to other devices */
  deleted: boolean;
  /** last change to name / days / order / archived / deleted */
  t: number;
  ticks: Record<string, Tick>;
};

export const HABITS_KEY = "studylofi.habits";
export const MAX_NAME = 40;
/** past days that can still be ticked (forgot yesterday) */
export const FIX_DAYS = 6;
const KEEP_DAYS = 400;
const MAX_WALK = 1000;

const str = (v: unknown, fallback: string) => (typeof v === "string" ? v : fallback);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

function cleanTicks(v: unknown): Record<string, Tick> {
  const out: Record<string, Tick> = {};
  if (!v || typeof v !== "object") return out;
  for (const [day, tick] of Object.entries(v as Record<string, unknown>)) {
    const k = tick as Partial<Tick> | null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && k && typeof k.done === "boolean") out[day] = { done: k.done, t: num(k.t) };
  }
  return out;
}

/** Tolerates missing or broken storage. */
export function cleanHabits(v: unknown): Habit[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((h: Partial<Habit> | null, i) =>
    h && typeof h.id === "string"
      ? [
          {
            id: h.id,
            name: str(h.name, "habit").slice(0, MAX_NAME),
            days: Array.isArray(h.days) ? h.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : [],
            start: str(h.start, "1970-01-01"),
            order: typeof h.order === "number" ? h.order : i,
            archived: h.archived === true,
            deleted: h.deleted === true,
            t: num(h.t),
            ticks: cleanTicks(h.ticks),
          },
        ]
      : [],
  );
}

/** What the window and Settings show (deleted ones are only kept for sync). */
export const visible = (habits: Habit[]) => habits.filter((h) => !h.deleted).sort((a, b) => a.order - b.order);

export function addHabit(habits: Habit[], name: string, id: string, today: string, now: number): Habit[] {
  const clean = name.trim().slice(0, MAX_NAME);
  if (!clean) return habits;
  const order = Math.max(-1, ...habits.map((h) => h.order)) + 1;
  return [...habits, { id, name: clean, days: [], start: today, order, archived: false, deleted: false, t: now, ticks: {} }];
}

const edit = (habits: Habit[], id: string, now: number, change: Partial<Habit>) =>
  habits.map((h) => (h.id === id ? { ...h, ...change, t: now } : h));

export const renameHabit = (habits: Habit[], id: string, name: string, now: number) => {
  const clean = name.trim().slice(0, MAX_NAME);
  return clean ? edit(habits, id, now, { name: clean }) : habits;
};
export const setDays = (habits: Habit[], id: string, days: number[], now: number) =>
  edit(habits, id, now, { days: [...new Set(days)].sort((a, b) => a - b) });
export const archiveHabit = (habits: Habit[], id: string, archived: boolean, now: number) =>
  edit(habits, id, now, { archived });
export const removeHabit = (habits: Habit[], id: string, now: number) =>
  edit(habits, id, now, { deleted: true, ticks: {} });

/** Move to position `to` among visible habits; only habits whose place changed get a new edit time. */
export function moveHabit(habits: Habit[], id: string, to: number, now: number): Habit[] {
  const list = visible(habits);
  const from = list.findIndex((h) => h.id === id);
  const target = Math.max(0, Math.min(list.length - 1, to));
  if (from < 0 || target === from) return habits;
  const ids = list.map((h) => h.id).filter((x) => x !== id);
  ids.splice(target, 0, id);
  const order = new Map(ids.map((x, i) => [x, i]));
  return habits.map((h) => {
    const o = order.get(h.id);
    return o === undefined || o === h.order ? h : { ...h, order: o, t: now };
  });
}

/** On one of its weekdays (ignores the start day). */
export const isScheduled = (h: Habit, day: string) => h.days.length === 0 || h.days.includes(weekday(day));
export const isDue = (h: Habit, day: string) => day >= h.start && isScheduled(h, day);
export const isDone = (h: Habit, day: string) => h.ticks[day]?.done === true;
/** Today and up to FIX_DAYS back, on its weekdays; also days before it was added (ticking one moves the start back). */
export const canTick = (h: Habit, day: string, today: string) =>
  isScheduled(h, day) && day <= today && day >= addDays(today, -FIX_DAYS);

/** Flip a day's tick; old ticks are dropped. */
export function toggleDay(habits: Habit[], id: string, day: string, now: number, today: string): Habit[] {
  const oldest = addDays(today, -KEEP_DAYS);
  return habits.map((h) => {
    if (h.id !== id) return h;
    const ticks = Object.fromEntries(Object.entries(h.ticks).filter(([d]) => d >= oldest));
    const tick = { done: !isDone(h, day), t: now };
    const start = day < h.start ? { start: day, t: now } : {};
    return { ...h, ...start, ticks: { ...ticks, [day]: tick } };
  });
}

/** Due days done in a row, ending today; today not done yet doesn't break it, nor do days it isn't due. */
export function streak(h: Habit, today: string): number {
  let day = isDone(h, today) ? today : addDays(today, -1);
  let n = 0;
  for (let i = 0; i < MAX_WALK && day >= h.start; i++, day = addDays(day, -1)) {
    if (!isDue(h, day)) continue;
    if (!isDone(h, day)) break;
    n++;
  }
  return n;
}

/** n of the habits due today that are done. */
export function todayProgress(habits: Habit[], today: string) {
  const due = visible(habits).filter((h) => !h.archived && isDue(h, today));
  return { done: due.filter((h) => isDone(h, today)).length, total: due.length };
}

const sortKeys = <T>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

/**
 * Two devices' habits as one: per habit the newer edit wins, per day the newer tick wins,
 * so ticks made on different devices both survive.
 */
export function mergeHabits(a: unknown, b: unknown): Habit[] {
  const byId = new Map(cleanHabits(a).map((h) => [h.id, h]));
  for (const theirs of cleanHabits(b)) {
    const mine = byId.get(theirs.id);
    if (!mine) {
      byId.set(theirs.id, theirs);
      continue;
    }
    const base = theirs.t >= mine.t ? theirs : mine;
    const ticks = { ...mine.ticks };
    for (const [day, tick] of Object.entries(theirs.ticks)) {
      const m = ticks[day];
      if (!m || tick.t > m.t || (tick.t === m.t && tick.done)) ticks[day] = tick;
    }
    byId.set(theirs.id, { ...base, ticks: base.deleted ? {} : ticks });
  }
  return [...byId.values()]
    .sort((x, y) => x.order - y.order || (x.id < y.id ? -1 : 1))
    .map((h) => ({ ...h, ticks: sortKeys(h.ticks) }));
}
