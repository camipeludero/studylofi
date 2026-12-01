import MaskIcon from "@/components/Basic/MaskIcon";
import { useRadio } from "@/components/Radio/RadioContext";
import { MOODS, type MoodId } from "@/components/Radio/stations";
import type { TileSize } from "../homeLayout";
import Tile from "./Tile";

const FIELD = "field min-w-0 flex-1 truncate border-2 border-border bg-surface px-1 py-0.5 text-[0.7rem] text-ink";
const KEY = "bevel-btn flex h-7 flex-1 items-center justify-center rounded-[2px] border-2 border-border bg-surface text-[0.65rem] text-ink disabled:opacity-40";

/** The radio as a little retro CD player: mood, station, volume, transport (small: just station + transport). */
export default function RadioTile({ size, onOpen }: { size: TileSize; onOpen: () => void }) {
  const r = useRadio();
  const on = r.status === "playing" || r.status === "loading";
  const mood = MOODS.find((m) => m.id === r.moodId);
  const moods: { id: MoodId; label: string }[] = [
    ...MOODS.map((m) => ({ id: m.id, label: m.label })),
    ...(r.favorites.length ? [{ id: "favorites" as const, label: "favorites" }] : []),
    ...(r.spotify ? [{ id: "spotify" as const, label: "spotify" }] : []),
  ];
  const status = r.status === "loading" ? "tuning in…" : r.status === "error" ? (r.error ?? "can't play this one") : r.status;

  if (size === "small") {
    return (
      <Tile label="radio" windowTitle="music.exe" onOpen={onOpen} className="h-28 gap-1 p-2">
        <div className="flex items-center gap-1.5">
          {mood ? <MaskIcon src={mood.icon} className={`size-7 shrink-0 text-primary ${on ? "pet-bob" : ""}`} /> : <span>♪</span>}
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-xs font-bold">{r.station.name}</span>
            <span className="text-[0.6rem] opacity-80">{status}</span>
          </div>
        </div>
        <div className="mt-auto flex gap-1">
          <button type="button" aria-label="Previous station" className={KEY} onClick={r.prev}>
            ◀◀
          </button>
          <button type="button" aria-label={on ? "Pause" : "Play"} className={KEY} onClick={r.togglePlay}>
            {on ? "❚❚" : "▶"}
          </button>
          <button type="button" aria-label="Next station" className={KEY} onClick={r.next}>
            ▶▶
          </button>
        </div>
      </Tile>
    );
  }

  return (
    <Tile label="radio" windowTitle="music.exe" onOpen={onOpen} className="flex-row gap-2 p-2">
      <div className="sunken flex size-[5.5rem] shrink-0 flex-col items-center justify-center gap-1 border-2 border-border bg-highlight text-primary">
        {mood ? <MaskIcon src={mood.icon} className={`size-10 ${on ? "pet-bob" : ""}`} /> : <span className="text-2xl">♪</span>}
        <span className="text-[0.55rem] text-ink">{status}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <label className="flex items-center gap-1 text-[0.7rem]">
          <span className="w-12 shrink-0">mood:</span>
          <select aria-label="Mood" className={FIELD} value={r.moodId} onChange={(e) => r.setMood(e.target.value as MoodId)}>
            {moods.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1 text-[0.7rem]">
          <span className="w-12 shrink-0">station:</span>
          <select aria-label="Station" className={FIELD} value={r.station.id} onChange={(e) => r.selectStation(e.target.value)} disabled={r.moodId === "spotify"}>
            {r.stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <input
          type="range"
          aria-label="Volume"
          min={0}
          max={100}
          value={r.muted ? 0 : r.volume}
          onChange={(e) => r.setVolume(Number(e.target.value))}
          className="my-0.5 w-full"
        />
        <div className="flex gap-1">
          <button type="button" aria-label="Previous station" className={KEY} onClick={r.prev}>
            ◀◀
          </button>
          <button type="button" aria-label="Play" className={KEY} disabled={on} onClick={r.togglePlay}>
            ▶
          </button>
          <button type="button" aria-label="Pause" className={KEY} disabled={!on} onClick={r.togglePlay}>
            ❚❚
          </button>
          <button type="button" aria-label="Next station" className={KEY} onClick={r.next}>
            ▶▶
          </button>
        </div>
      </div>
    </Tile>
  );
}
