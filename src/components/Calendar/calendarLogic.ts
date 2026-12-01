import { addDays, dayKey, weekStart } from "@/lib/days";

/** An event as the widget shows it. `days` are local "YYYY-MM-DD" keys (several for a multi-day event). */
export type CalEvent = { id: string; title: string; days: string[]; allDay: boolean; start: Date | null; link?: string };

/** The 6 weeks (Monday first) that show `month` (0 = January) of `year`. */
export function monthGrid(year: number, month: number): string[] {
  const first = weekStart(dayKey(new Date(year, month, 1)));
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}

/** Steps a month, rolling the year over. */
export function shiftMonth({ year, month }: { year: number; month: number }, by: number) {
  const d = new Date(year, month + by, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/** "2026-12" for the month a day key is in. */
export const monthOf = (day: string) => day.slice(0, 7);

/** A Google Calendar API event (only the fields we read). */
export type GoogleEvent = {
  id: string;
  summary?: string;
  htmlLink?: string;
  status?: string;
  start?: { date?: string; dateTime?: string };
  end?: { date?: string; dateTime?: string };
};

/** Google events -> ours. All-day events have an exclusive end date; cancelled ones are dropped. */
export function fromGoogle(items: GoogleEvent[]): CalEvent[] {
  return items.flatMap((e): CalEvent[] => {
    if (e.status === "cancelled" || !e.start) return [];
    const base = { id: e.id, title: e.summary?.trim() || "(no title)", link: e.htmlLink };
    if (e.start.date) {
      const days = [e.start.date];
      // capped: a mistaken years-long event shouldn't build thousands of keys
      while (e.end?.date && addDays(days.at(-1)!, 1) < e.end.date && days.length < 62) days.push(addDays(days.at(-1)!, 1));
      return [{ ...base, days, allDay: true, start: null }];
    }
    if (!e.start.dateTime) return [];
    const start = new Date(e.start.dateTime);
    return Number.isNaN(start.getTime()) ? [] : [{ ...base, days: [dayKey(start)], allDay: false, start }];
  });
}

/** Events on `day`: all-day first, then by start time. */
export function eventsOn(events: CalEvent[], day: string) {
  return events
    .filter((e) => e.days.includes(day))
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || (a.start?.getTime() ?? 0) - (b.start?.getTime() ?? 0));
}
