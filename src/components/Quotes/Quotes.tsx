import { useState } from "react";
import { formatDate } from "@/lib/time";
import CustomIcon from "../Basic/CustomIcon";
import { WindowFooter } from "../Basic/Window";
import { dailyIndex, QUOTES } from "./quoteList";

/** "Daily fortune": the day's quote, with "next" to browse more. */
export default function Quotes() {
  const [today] = useState(() => new Date());
  const [offset, setOffset] = useState(0);
  const quote = QUOTES[(dailyIndex(today) + offset) % QUOTES.length];

  return (
    <>
      <figure className="flex flex-auto flex-col justify-center gap-3 px-5 py-4">
        <figcaption className="text-xs tracking-wider text-primary uppercase">daily fortune · {formatDate(today)}</figcaption>
        <blockquote className="text-[clamp(1rem,6cqi,3rem)] leading-snug text-ink">“{quote}”</blockquote>
      </figure>
      <WindowFooter>
        <span>{offset === 0 ? "today's quote" : `${offset} more`}</span>
        <button
          type="button"
          aria-label="Next quote"
          className="win-btn ml-auto inline-flex size-[22px] items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5"
          onClick={() => setOffset((o) => (o + 1) % QUOTES.length)}
        >
          <CustomIcon name="next" color="var(--color-border)" className="size-4" />
        </button>
      </WindowFooter>
    </>
  );
}
