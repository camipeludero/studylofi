import { formatDuration } from "@/lib/time";
import { useVideo } from "./VideoContext";

/** Seek slider with elapsed time on the right (LIVE for streams, which can't seek). */
export default function ProgressBar({ className = "" }: { className?: string }) {
  const { progress, seek } = useVideo();
  const { time, duration, live } = progress;

  return (
    <div className={`flex items-center gap-2 text-xs tabular-nums ${className}`}>
      <input
        type="range"
        aria-label="Seek"
        className="min-w-0 flex-1"
        min={0}
        max={live ? 1 : Math.max(1, Math.floor(duration))}
        value={live ? 1 : Math.floor(time)}
        disabled={live}
        onChange={(e) => seek(Number(e.target.value))}
      />
      <span aria-label="Elapsed">{live ? "LIVE" : formatDuration(time)}</span>
    </div>
  );
}
