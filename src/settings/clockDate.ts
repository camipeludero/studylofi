import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DATE_FORMATS, type DateFormat } from "@/lib/time";

export const CLOCK_DATE_KEY = "studylofi.clock.date";

export type ClockDate = { format: DateFormat; show: boolean };
const DEFAULT: ClockDate = { format: "short", show: true };

/** How (and whether) the clock widget shows the date. */
export function useClockDate() {
  const [stored, setStored] = useLocalStorage<ClockDate>(CLOCK_DATE_KEY, DEFAULT);
  const value: ClockDate = {
    format: DATE_FORMATS.includes(stored?.format) ? stored.format : DEFAULT.format,
    show: stored?.show !== false,
  };
  const update = (patch: Partial<ClockDate>) => setStored({ ...value, ...patch });
  return [value, update] as const;
}
