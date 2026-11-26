import "../css/PlayerControl.css";
import CustomIcon from "../Basic/CustomIcon";
import Window from "../Basic/Window";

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
    <Window title="now" className="player-controlls">
      <div className="player-range">
        <input
          type="range"
          aria-label="Volume"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
        />
        <button type="button" aria-label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <CustomIcon name={muted ? "muted" : "volume"} />
        </button>
      </div>
      <div className="player-btns">
        <button type="button" aria-label="Previous track" onClick={onPrev}>
          <CustomIcon name="prev" />
        </button>
        <button type="button" aria-label="Next track" onClick={onNext}>
          <CustomIcon name="next" />
        </button>
      </div>
    </Window>
  );
}
