import expandIcon from "@/assets/icons/expand.svg";
import heartIcon from "@/assets/icons/heart.svg";
import shuffleIcon from "@/assets/icons/shuffle.svg";
import CustomIcon from "../Basic/CustomIcon";
import MaskIcon from "../Basic/MaskIcon";
import { useMusic } from "./MusicContext";

const ICON_BTN = "bevel-btn flex size-8 shrink-0 items-center justify-center border-none bg-transparent text-primary disabled:opacity-40";
const PLAY_BTN = "bevel-btn flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-surface";

/** Transport (heart, prev, play/pause, stop, next, shuffle) and volume/wallpaper row. */
export default function PlayerControl() {
  const m = useMusic();
  const playing = m.status === "playing";

  return (
    <div className="flex flex-col gap-2 px-4 pb-3">
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          className={`${ICON_BTN} ${m.isFavorite ? "opacity-100" : "opacity-60"}`}
          aria-pressed={m.isFavorite}
          aria-label="Favorite"
          title={m.isFavorite ? "Remove from favorites" : "Add to favorites"}
          onClick={m.toggleFavorite}
        >
          <MaskIcon src={heartIcon} />
        </button>
        <button type="button" className={ICON_BTN} aria-label="Previous track" onClick={m.prev}>
          <CustomIcon name="prev" />
        </button>
        <button type="button" className={PLAY_BTN} aria-label={playing ? "Pause video" : "Play video"} onClick={m.togglePlay}>
          <CustomIcon name={playing ? "pause" : "play"} />
        </button>
        <button type="button" className={ICON_BTN} aria-label="Stop video" disabled={m.status === "stopped"} onClick={m.stop}>
          <CustomIcon name="stop" />
        </button>
        <button type="button" className={ICON_BTN} aria-label="Next track" onClick={m.next}>
          <CustomIcon name="next" />
        </button>
        <button
          type="button"
          className={`${ICON_BTN} ${m.shuffle ? "opacity-100" : "opacity-50"}`}
          aria-pressed={m.shuffle}
          aria-label="Shuffle"
          onClick={m.toggleShuffle}
        >
          <MaskIcon src={shuffleIcon} />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={ICON_BTN} aria-label={m.muted ? "Unmute" : "Mute"} onClick={m.toggleMute}>
          <CustomIcon name={m.muted ? "muted" : "volume"} />
        </button>
        <input
          type="range"
          aria-label="Volume"
          className="flex-1"
          min={0}
          max={100}
          value={m.muted ? 0 : m.volume}
          onChange={(e) => m.setVolume(Number(e.target.value))}
        />
        <button
          type="button"
          className={ICON_BTN}
          aria-pressed={m.wallpaper}
          aria-label="Video as wallpaper"
          title={m.wallpaper ? "Back to window" : "Video as wallpaper"}
          onClick={m.toggleWallpaper}
        >
          <MaskIcon src={expandIcon} />
        </button>
      </div>
    </div>
  );
}
