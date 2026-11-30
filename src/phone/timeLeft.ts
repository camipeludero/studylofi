const DAY_MS = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);

export type Left = { left: number; total: number; done: number };

/** Days left in this week (Monday first) after today. */
export function weekLeft(now: Date): Left {
  const done = ((now.getDay() + 6) % 7) + 1;
  return { left: 7 - done, total: 7, done };
}

/** Days left in this year after today. */
export function yearLeft(now: Date): Left {
  const y = now.getFullYear();
  const total = daysBetween(new Date(y, 0, 1), new Date(y + 1, 0, 1));
  const done = daysBetween(new Date(y, 0, 1), now) + 1;
  return { left: total - done, total, done };
}
