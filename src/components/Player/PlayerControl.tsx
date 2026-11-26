import CustomIcon from "../Basic/CustomIcon";
import type { PlaybackStatus } from "./useYouTubePlayer";

type PlayerControlProps = {
  volume: number;
  muted: boolean;
  status: PlaybackStatus;
  wallpaper: boolean;
  onVolumeChange: (value: number) => void;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  onStop: () => void;
  onToggleWallpaper: () => void;
  onNext: () => void;
  onPrev: () => void;
};

const ICON_BTN = "bevel-btn flex size-8 shrink-0 items-center justify-center border-none bg-transparent disabled:opacity-40";
const PLAY_BTN = "bevel-btn flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-surface";

export default function PlayerControl({
  volume,
  muted,
  status,
  wallpaper,
  onVolumeChange,
  onToggleMute,
  onTogglePlay,
  onStop,
  onToggleWallpaper,
  onNext,
  onPrev,
}: PlayerControlProps) {
  const playing = status === "playing";

  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center justify-center gap-3">
        <button type="button" className={ICON_BTN} aria-label="Previous track" onClick={onPrev}>
          <CustomIcon name="prev" />
        </button>
        <button type="button" className={PLAY_BTN} aria-label={playing ? "Pause video" : "Play video"} onClick={onTogglePlay}>
          <CustomIcon name={playing ? "pause" : "play"} />
        </button>
        <button
          type="button"
          className={ICON_BTN}
          aria-label="Stop video"
          disabled={status === "stopped"}
          onClick={onStop}
        >
          <CustomIcon name="stop" />
        </button>
        <button type="button" className={ICON_BTN} aria-label="Next track" onClick={onNext}>
          <CustomIcon name="next" />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={ICON_BTN} aria-label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <CustomIcon name={muted ? "muted" : "volume"} />
        </button>
        <input
          type="range"
          aria-label="Volume"
          className="flex-1"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
        />
        <button
          type="button"
          className={ICON_BTN}
          aria-pressed={wallpaper}
          aria-label="Video as wallpaper"
          title={wallpaper ? "Back to window" : "Video as wallpaper"}
          onClick={onToggleWallpaper}
        >
          <CustomIcon name="expand" />
        </button>
      </div>
    </div>
  );
}
