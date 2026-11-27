import { useVideo } from "../Player/VideoContext";
import { SCENES, thumbnail } from "../Player/scenes";

const TILE =
  "grid size-12 place-items-center overflow-hidden border-2 border-border bg-cover bg-center outline-offset-2 group-hover:outline-2 group-hover:outline-highlight peer-checked:outline-3 peer-checked:outline-primary peer-focus-visible:outline-3 peer-focus-visible:outline-border";

/** Curated YouTube video sets for the video player; thumbnails come from each set's first video. */
export default function VideoSetPicker() {
  const { sceneId, setScene } = useVideo();
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
      {SCENES.map((s) => (
        <label key={s.id} className="group flex cursor-pointer flex-col items-center gap-1">
          <input
            type="radio"
            name="video-set"
            value={s.id}
            className="peer sr-only"
            checked={sceneId === s.id}
            onChange={() => setScene(s.id)}
          />
          <span aria-hidden="true" className={TILE} style={{ backgroundImage: `url(${thumbnail(s.tracks[0].videoId, "default")})` }} />
          <span className="text-xs">{s.label}</span>
        </label>
      ))}
    </div>
  );
}
