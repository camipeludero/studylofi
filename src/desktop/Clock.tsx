import { useNow } from "@/hooks/useNow";
import { formatClock } from "@/lib/time";

export default function Clock() {
  const now = useNow(1000);
  return (
    <time
      dateTime={now.toISOString()}
      className="shrink-0 border-2 border-border bg-white px-3 py-1 text-xs whitespace-nowrap text-primary"
    >
      {formatClock(now)}
    </time>
  );
}
