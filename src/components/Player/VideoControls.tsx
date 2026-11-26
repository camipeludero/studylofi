import expandIcon from "@/assets/icons/expand.svg";
import CustomIcon from "../Basic/CustomIcon";
import MaskIcon from "../Basic/MaskIcon";
import { useMusic } from "./MusicContext";

const ICON_BTN = "bevel-btn flex size-8 shrink-0 items-center justify-center border-none bg-transparent text-primary disabled:opacity-40";

/** Play/pause, stop, volume and the wallpaper toggle for the video window. */
export default function VideoControls() {
  const m = useMusic();
  const playing = m.status === "playing";

  return (
    <div className="flex items-center gap-2 px-3 pb-3">
      <button type="button" className={ICON_BTN} aria-label={playing ? "Pause video" : "Play video"} onClick={m.togglePlay}>
        <CustomIcon name={playing ? "pause" : "play"} />
      </button>
      <button type="button" className={ICON_BTN} aria-label="Stop video" disabled={m.status === "stopped"} onClick={m.stop}>
        <CustomIcon name="stop" />
      </button>
      <button type="button" className={ICON_BTN} aria-label={m.muted ? "Unmute" : "Mute"} onClick={m.toggleMute}>
        <CustomIcon name={m.muted ? "muted" : "volume"} />
      </button>
      <input
        type="range"
        aria-label="Volume"
        className="min-w-0 flex-1"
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
  );
}
