import { useState } from "react";
import refreshIcon from "@/assets/icons/refresh.svg";
import MaskIcon from "../Basic/MaskIcon";
import { WindowFooter } from "../Basic/Window";
import { dailyIndex, QUOTES } from "./quoteList";

/** The day's quote, with refresh to see another. */
export default function Quotes() {
  const [today] = useState(() => new Date());
  const [offset, setOffset] = useState(0);
  const quote = QUOTES[(dailyIndex(today) + offset) % QUOTES.length];

  return (
    <>
      <figure className="flex flex-auto flex-col justify-center gap-3 px-5 py-4">
        <blockquote className="text-[clamp(1rem,6cqmin,3rem)] leading-snug text-ink">“{quote}”</blockquote>
      </figure>
      <WindowFooter>
        <button
          type="button"
          aria-label="New quote"
          className="win-btn ml-auto inline-flex size-[22px] items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5 text-border"
          onClick={() => setOffset((o) => (o + 1) % QUOTES.length)}
        >
          <MaskIcon src={refreshIcon} className="size-4" />
        </button>
      </WindowFooter>
    </>
  );
}
