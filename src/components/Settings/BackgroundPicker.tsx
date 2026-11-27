import { useAppearance } from "@/settings/AppearanceContext";
import { BACKGROUNDS, THEME_BACKGROUND, findBackground, type BackgroundChoice } from "@/settings/backgrounds";

const TILE =
  "grid size-12 place-items-center overflow-hidden border-2 border-border bg-cover bg-center [image-rendering:pixelated] outline-offset-2 group-hover:outline-2 group-hover:outline-highlight peer-checked:outline-3 peer-checked:outline-primary peer-focus-visible:outline-3 peer-focus-visible:outline-border";

/** Desktop background: follow the theme's scene, or pick one. */
export default function BackgroundPicker() {
  const { theme, backgroundChoice, setBackgroundChoice, background } = useAppearance();
  const themeScene = findBackground(THEME_BACKGROUND[theme]);
  const options: { id: BackgroundChoice; label: string; image?: string }[] = [
    { id: "auto", label: `${theme} (default)`, image: themeScene?.thumb ?? themeScene?.src },
    ...BACKGROUNDS.map((b) => ({ id: b.id, label: b.label, image: b.thumb ?? b.src })),
  ];

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
        {options.map((o) => (
          <label key={o.id} className="group flex cursor-pointer flex-col items-center gap-1">
            <input
              type="radio"
              name="background"
              value={o.id}
              className="peer sr-only"
              checked={backgroundChoice === o.id}
              onChange={() => setBackgroundChoice(o.id)}
            />
            <span
              aria-hidden="true"
              className={`${TILE} ${o.image ? "" : "wallpaper"}`}
              style={o.image ? { backgroundImage: `url(${o.image})` } : undefined}
            />
            <span className="text-center text-xs">{o.label}</span>
          </label>
        ))}
      </div>
      {background.credit && <p className="mt-2 text-xs opacity-80">art: {background.credit}</p>}
    </>
  );
}
