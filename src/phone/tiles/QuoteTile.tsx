import { dailyIndex, QUOTES } from "@/components/Quotes/quoteList";
import { useNow } from "@/hooks/useNow";
import type { TileSize } from "../homeLayout";
import Tile from "./Tile";

/** Today's quote. */
export default function QuoteTile({ size, onOpen }: { size: TileSize; onOpen: () => void }) {
  const now = useNow(60_000);
  return (
    <Tile label="quote" onOpen={onOpen} className={`p-3 ${size === "big" ? "h-60 justify-center" : "h-36"}`}>
      <p className={`flex gap-2 leading-snug ${size === "big" ? "text-xl" : "text-sm"}`}>
        <span aria-hidden="true" className="mt-1 h-4 w-1 shrink-0 bg-bar" />
        {QUOTES[dailyIndex(now)]}
      </p>
    </Tile>
  );
}
