import { useNow } from "@/hooks/useNow";
import { formatClock } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";

export default function Clock() {
  const now = useNow(1000);
  const { hour12 } = useAppearance();
  return (
    <time
      dateTime={now.toISOString()}
      className="sunken shrink-0 border-2 border-border bg-surface px-3 py-1 text-xs whitespace-nowrap text-ink"
    >
      {formatClock(now, { hour12 })}
    </time>
  );
}
