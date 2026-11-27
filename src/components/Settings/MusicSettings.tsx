import heartIcon from "@/assets/icons/heart.svg";
import musicIcon from "@/assets/icons/music.svg";
import MaskIcon from "../Basic/MaskIcon";
import { useRadio } from "../Radio/RadioContext";
import { MOODS, type MoodId } from "../Radio/stations";
import SpotifyLink from "./SpotifyLink";

const TILE =
  "grid size-12 place-items-center border-2 border-border bg-surface text-primary outline-offset-2 group-hover:outline-2 group-hover:outline-highlight peer-checked:outline-3 peer-checked:outline-primary peer-focus-visible:outline-3 peer-focus-visible:outline-border peer-disabled:opacity-40";
const BTN = "bevel-btn flex items-center gap-2 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink";

/** Radio moods (pixel icons), stations in the mood, favorite the current station. */
export default function MusicSettings() {
  const r = useRadio();
  const moods: { id: MoodId; label: string; icon: string }[] = [
    ...MOODS.map((m) => ({ id: m.id, label: m.label, icon: m.icon })),
    { id: "favorites", label: "favorites", icon: heartIcon },
    ...(r.spotify ? [{ id: "spotify" as const, label: "spotify", icon: musicIcon }] : []),
  ];
  const onSpotify = r.moodId === "spotify";

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3" role="radiogroup" aria-label="Mood">
        {moods.map((m) => {
          const disabled = m.id === "favorites" && r.favorites.length === 0;
          return (
            <label
              key={m.id}
              title={disabled ? "Save a station with the heart to add favorites" : undefined}
              className={`group flex flex-col items-center gap-1 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
            >
              <input
                type="radio"
                name="mood"
                value={m.id}
                className="peer sr-only"
                checked={r.moodId === m.id}
                disabled={disabled}
                onChange={() => r.setMood(m.id)}
              />
              <span aria-hidden="true" className={TILE}>
                <MaskIcon src={m.icon} className="size-7" />
              </span>
              <span className="text-xs">{m.label}</span>
            </label>
          );
        })}
      </div>

      {!onSpotify && (
        <>
          <ul className="flex flex-col gap-0.5" aria-label="Stations">
            {r.stations.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={s.id === r.station.id}
                  className={`menu-item w-full truncate px-2 py-1 text-left text-xs hover:bg-highlight ${s.id === r.station.id ? "bg-highlight" : ""}`}
                  onClick={() => r.selectStation(s.id)}
                >
                  {s.id === r.station.id ? "▶ " : ""}
                  {s.name}
                </button>
              </li>
            ))}
          </ul>

          <button type="button" className={BTN} aria-pressed={r.isFavorite} onClick={r.toggleFavorite}>
            <MaskIcon src={heartIcon} className={`size-4 text-primary ${r.isFavorite ? "" : "opacity-50"}`} />
            <span className="truncate">{r.isFavorite ? "remove station from favorites" : "add station to favorites"}</span>
          </button>
          <p className="text-[0.625rem] opacity-70">stations: radio-browser.info</p>
        </>
      )}

      <SpotifyLink />
    </div>
  );
}
