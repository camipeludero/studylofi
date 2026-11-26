import heartIcon from "@/assets/icons/heart.svg";
import MaskIcon from "../Basic/MaskIcon";
import { useMusic } from "../Player/MusicContext";
import { SCENES, thumbnail, type SceneId } from "../Player/scenes";

const LEGEND = "mb-2 text-xs tracking-wider text-primary uppercase";
const TILE =
  "grid size-12 place-items-center overflow-hidden border-2 border-border bg-cover bg-center outline-offset-2 group-hover:outline-2 group-hover:outline-highlight peer-checked:outline-3 peer-checked:outline-primary peer-focus-visible:outline-3 peer-focus-visible:outline-border peer-disabled:opacity-40";

/** Scenes = curated video sets; thumbnails come from each scene's first video. */
export default function ScenePicker() {
  const { sceneId, setScene, favorites } = useMusic();
  const options: { id: SceneId; label: string; image?: string }[] = [
    ...SCENES.map((s) => ({ id: s.id, label: s.label, image: thumbnail(s.tracks[0].videoId, "default") })),
    { id: "favorites", label: "favorites" },
  ];

  return (
    <fieldset>
      <legend className={LEGEND}>scenes</legend>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
        {options.map((o) => {
          const disabled = o.id === "favorites" && favorites.length === 0;
          return (
            <label
              key={o.id}
              title={disabled ? "Like a video with the heart to add favorites" : undefined}
              className={`group flex flex-col items-center gap-1 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
            >
              <input
                type="radio"
                name="scene"
                value={o.id}
                className="peer sr-only"
                checked={sceneId === o.id}
                disabled={disabled}
                onChange={() => setScene(o.id)}
              />
              <span aria-hidden="true" className={TILE} style={o.image ? { backgroundImage: `url(${o.image})` } : undefined}>
                {!o.image && <MaskIcon src={heartIcon} className="size-6 text-primary" />}
              </span>
              <span className="text-xs">{o.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
