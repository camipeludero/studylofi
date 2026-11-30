import { dailyIndex, QUOTES } from "@/components/Quotes/quoteList";
import { useNow } from "@/hooks/useNow";
import Tile from "./Tile";

/** Today's quote. */
export default function QuoteTile({ onOpen }: { onOpen: () => void }) {
  const now = useNow(60_000);
  return (
    <Tile label="quote" onOpen={onOpen} className="h-36 p-3">
      <p className="flex gap-2 text-sm leading-snug">
        <span aria-hidden="true" className="mt-1 h-4 w-1 shrink-0 bg-bar" />
        {QUOTES[dailyIndex(now)]}
      </p>
    </Tile>
  );
}
