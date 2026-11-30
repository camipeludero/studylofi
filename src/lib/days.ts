/** Local calendar days as sortable "YYYY-MM-DD" keys. */

const pad = (n: number) => String(n).padStart(2, "0");

export const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parse = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y!, m! - 1, d!);
};

/** Steps by calendar days, so daylight saving changes don't skip or repeat a day. */
export function addDays(day: string, n: number) {
  const d = parse(day);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Monday of the week `day` is in. */
export const weekStart = (day: string) => addDays(day, -((weekday(day) + 6) % 7));

/** 0 = Sunday */
export const weekday = (day: string) => parse(day).getDay();
