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

/** e.g. "Thu, Nov 26" */
export const formatDate = (date: Date, locale?: string) =>
  date.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" });

/** Media time: "4:05", or "1:02:03" past an hour. */
export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}
