import { useNow } from "@/hooks/useNow";
import { weekLeft, yearLeft, type Left } from "../timeLeft";

function Bar({ label, value }: { label: string; value: Left }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={value.total}
        aria-valuenow={value.done}
        className="h-3.5 overflow-hidden rounded-full border-2 border-border bg-surface"
      >
        <div className="h-full bg-bar" style={{ width: `${(value.done / value.total) * 100}%` }} />
      </div>
      <span className="text-xs font-bold">
        {label} · {value.left} {value.left === 1 ? "day" : "days"} left
      </span>
    </div>
  );
}

/** How much of the week and the year is left. */
export default function TimeLeftTile() {
  const now = useNow(60_000);
  return (
    <section aria-label="time left" className="flex flex-col justify-center gap-2 text-ink">
      <Bar label="this week" value={weekLeft(now)} />
      <Bar label={String(now.getFullYear())} value={yearLeft(now)} />
    </section>
  );
}
