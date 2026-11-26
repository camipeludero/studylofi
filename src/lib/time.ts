const pad = (n: number) => String(n).padStart(2, "0");

/** Formats a number of seconds as MM:SS. */
export function formatCountdown(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

/** Short wall-clock time, e.g. "11:22 AM" (locale dependent). */
export const formatClock = (date: Date, locale?: string) =>
  date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
