import { useNow } from "@/hooks/useNow";
import { formatClock } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";
import Tile from "./Tile";

/** Big clock; follows the 12/24h setting. */
export default function ClockTile({ onOpen }: { onOpen: () => void }) {
  const now = useNow(1000);
  const { hour12 } = useAppearance();
  return (
    <Tile label="clock" onOpen={onOpen} className="h-20 flex-1">
      <span className="absolute top-1.5 right-2.5 text-[0.55rem] tracking-widest">TIME</span>
      <time dateTime={now.toISOString()} className="m-auto text-4xl leading-none tabular-nums" aria-label="Current time">
        {formatClock(now, { hour12 })}
      </time>
    </Tile>
  );
}
