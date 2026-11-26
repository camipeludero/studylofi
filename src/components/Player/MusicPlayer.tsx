import CustomIcon from "../Basic/CustomIcon";
import { WindowFooter } from "../Basic/Window";
import { useMusic } from "./MusicContext";
import ProgressBar from "./ProgressBar";

const ICON_BTN = "bevel-btn flex shrink-0 items-center justify-center border-none bg-transparent text-primary";

/** "now playing": prev / play-pause / next, title and progress. Link, shuffle, favorites and volume live in Settings > music. */
export default function MusicPlayer() {
  const { title, status, prev, next, togglePlay } = useMusic();
  const playing = status === "playing";

  return (
    <div className="flex min-h-0 flex-auto flex-col justify-center gap-3 overflow-hidden px-5 pt-4 pb-3 [&>*]:shrink-0">
      <div className="flex items-center justify-center gap-[clamp(1rem,8cqi,3rem)]">
        <button type="button" className={`${ICON_BTN} size-[clamp(2rem,10cqi,4rem)]`} aria-label="Previous track" onClick={prev}>
          <CustomIcon name="prev" className="size-[80%]" />
        </button>
        <button
          type="button"
          className={`${ICON_BTN} size-[clamp(3rem,18cqi,6rem)] rounded-full border-2! border-primary`}
          aria-label={playing ? "Pause" : "Play"}
          onClick={togglePlay}
        >
          <CustomIcon name={playing ? "pause" : "play"} className="size-[55%]" />
        </button>
        <button type="button" className={`${ICON_BTN} size-[clamp(2rem,10cqi,4rem)]`} aria-label="Next track" onClick={next}>
          <CustomIcon name="next" className="size-[80%]" />
        </button>
      </div>
      <p aria-label="Now playing" className="truncate text-center text-xs tracking-[0.15em] text-primary uppercase">
        {title ?? "loading…"}
      </p>
      <ProgressBar className="text-primary" />
      <WindowFooter />
    </div>
  );
}
