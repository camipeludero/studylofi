import CustomIcon from "../Basic/CustomIcon";
import Window from "../Basic/Window";

const ICON_BTN = "ml-2 flex size-8 items-center justify-center border-none bg-transparent";

type PlayerControlProps = {
  volume: number;
  muted: boolean;
  onVolumeChange: (value: number) => void;
  onToggleMute: () => void;
  onNext: () => void;
  onPrev: () => void;
};

export default function PlayerControl({ volume, muted, onVolumeChange, onToggleMute, onNext, onPrev }: PlayerControlProps) {
  return (
    <Window title="now" className="fixed bottom-0 left-0 z-[98] mb-4 ml-4">
      <div className="flex w-full items-center justify-center p-4">
        <input
          type="range"
          aria-label="Volume"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
        />
        <button type="button" className={ICON_BTN} aria-label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <CustomIcon name={muted ? "muted" : "volume"} />
        </button>
      </div>
      <div className="flex w-full items-center justify-center pt-4">
        <button type="button" className={ICON_BTN} aria-label="Previous track" onClick={onPrev}>
          <CustomIcon name="prev" />
        </button>
        <button type="button" className={ICON_BTN} aria-label="Next track" onClick={onNext}>
          <CustomIcon name="next" />
        </button>
      </div>
    </Window>
  );
}
