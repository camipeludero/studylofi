const pad = (n: number) => String(n).padStart(2, "0");

/** Formats a number of seconds as MM:SS. */
export function formatCountdown(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

type ClockOptions = { hour12?: boolean; seconds?: boolean; locale?: string };

/** Wall-clock time, e.g. "11:22 AM" or "23:22". */
export const formatClock = (date: Date, { hour12, seconds, locale }: ClockOptions = {}) =>
  date.toLocaleTimeString(locale, {
    hour: hour12 === false ? "2-digit" : "numeric",
    minute: "2-digit",
    ...(seconds && { second: "2-digit" }),
    ...(hour12 !== undefined && { hour12 }),
  });

export const DATE_FORMATS = ["short", "long", "mdy", "dmy", "iso"] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

/** "Thu, Nov 26" · "Thursday, November 26" · "11/26/2026" · "26/11/2026" · "2026-11-26" */
export function formatDate(date: Date, format: DateFormat = "short", locale?: string) {
  const [y, m, d] = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())];
  if (format === "mdy") return `${m}/${d}/${y}`;
  if (format === "dmy") return `${d}/${m}/${y}`;
  if (format === "iso") return `${y}-${m}-${d}`;
  const long = format === "long";
  return date.toLocaleDateString(locale, {
    weekday: long ? "long" : "short",
    month: long ? "long" : "short",
    day: "numeric",
  });
}

/** Media time: "4:05", or "1:02:03" past an hour. */
export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}
