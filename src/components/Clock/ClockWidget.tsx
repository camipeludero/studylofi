import { useNow } from "@/hooks/useNow";
import { formatClock, formatDate } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";
import { useClockDate } from "@/settings/clockDate";
import { WindowFooter } from "../Basic/Window";

/** Big clock; sizes use cqmin so it scales with the window (and fills focus mode). */
export default function ClockWidget() {
  const now = useNow(1000);
  const { hour12 } = useAppearance();
  const [date] = useClockDate();

  return (
    <>
      <div className="flex flex-auto flex-col items-center justify-center gap-[clamp(0.25rem,2cqmin,1.5rem)] px-4 py-5">
        <time
          dateTime={now.toISOString()}
          className="text-[clamp(2.5rem,20cqmin,18rem)] leading-none text-primary tabular-nums"
          aria-label="Current time"
        >
          {formatClock(now, { hour12 })}
        </time>
        {date.show && <p className="text-[clamp(0.875rem,4cqmin,2.5rem)] text-ink">{formatDate(now, date.format)}</p>}
      </div>
      <WindowFooter />
    </>
  );
}
