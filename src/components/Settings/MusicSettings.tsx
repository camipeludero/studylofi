import heartIcon from "@/assets/icons/heart.svg";
import Checkbox from "../Basic/Checkbox";
import MaskIcon from "../Basic/MaskIcon";
import { useMusic } from "../Player/MusicContext";
import UrlBar from "../Player/UrlBar";
import ScenePicker from "./ScenePicker";

const BTN = "bevel-btn flex items-center gap-2 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink";

/** Music sets, paste a link, shuffle, favorite the current track, volume. */
export default function MusicSettings() {
  const m = useMusic();
  return (
    <div className="flex flex-col gap-3">
      <ScenePicker />
      <UrlBar />
      <Checkbox checked={m.shuffle} onChange={m.toggleShuffle}>
        shuffle
      </Checkbox>
      <button type="button" className={BTN} aria-pressed={m.isFavorite} onClick={m.toggleFavorite}>
        <MaskIcon src={heartIcon} className={`size-4 text-primary ${m.isFavorite ? "" : "opacity-50"}`} />
        <span className="truncate">{m.isFavorite ? "remove from favorites" : "add current track to favorites"}</span>
      </button>
      <label className="flex items-center gap-2 text-xs">
        volume
        <input
          type="range"
          aria-label="Music volume"
          className="min-w-0 flex-1"
          min={0}
          max={100}
          value={m.muted ? 0 : m.volume}
          onChange={(e) => m.setVolume(Number(e.target.value))}
        />
      </label>
    </div>
  );
}
