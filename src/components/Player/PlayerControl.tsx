import CustomIcon from "../Basic/CustomIcon";

type PlayerControlProps = {
  volume: number;
  muted: boolean;
  onVolumeChange: (value: number) => void;
  onToggleMute: () => void;
  onNext: () => void;
  onPrev: () => void;
};

const ICON_BTN = "flex size-8 items-center justify-center border-none bg-transparent";

export default function PlayerControl({ volume, muted, onVolumeChange, onToggleMute, onNext, onPrev }: PlayerControlProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-3">
      <button type="button" className={ICON_BTN} aria-label="Previous track" onClick={onPrev}>
        <CustomIcon name="prev" />
      </button>
      <button type="button" className={ICON_BTN} aria-label="Next track" onClick={onNext}>
        <CustomIcon name="next" />
      </button>
      <input
        type="range"
        aria-label="Volume"
        className="mx-2 flex-1"
        min={0}
        max={100}
        value={volume}
        onChange={(e) => onVolumeChange(Number(e.target.value))}
      />
      <button type="button" className={ICON_BTN} aria-label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
        <CustomIcon name={muted ? "muted" : "volume"} />
      </button>
    </div>
  );
}
