import { formatDuration } from "@/lib/time";
import { useMusic } from "./MusicContext";

/** Elapsed time + seek slider; live streams show LIVE and can't seek. */
export default function ProgressBar() {
  const { progress, seek } = useMusic();
  const { time, duration, live } = progress;

  return (
    <div className="flex items-center gap-2 px-4 text-xs text-ink tabular-nums">
      <span>{formatDuration(time)}</span>
      <input
        type="range"
        aria-label="Seek"
        className="flex-1"
        min={0}
        max={live ? 1 : Math.max(1, Math.floor(duration))}
        value={live ? 1 : Math.floor(time)}
        disabled={live}
        onChange={(e) => seek(Number(e.target.value))}
      />
      <span>{live ? "LIVE" : formatDuration(duration)}</span>
    </div>
  );
}
