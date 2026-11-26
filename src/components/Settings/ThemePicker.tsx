import { useAppearance } from "@/settings/AppearanceContext";
import { THEMES } from "@/settings/themes";

export default function ThemePicker() {
  const { theme, setTheme } = useAppearance();
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
      {THEMES.map((t) => (
        <label key={t.id} className="group flex cursor-pointer flex-col items-center gap-1">
          <input
            type="radio"
            name="theme"
            value={t.id}
            className="peer sr-only"
            checked={theme === t.id}
            onChange={() => setTheme(t.id)}
          />
          <span
            aria-hidden="true"
            className="grid size-10 grid-cols-2 border-2 border-border outline-offset-2 group-hover:outline-2 group-hover:outline-highlight peer-checked:outline-3 peer-checked:outline-primary peer-focus-visible:outline-3 peer-focus-visible:outline-border"
          >
            {t.swatches.map((c) => (
              <span key={c} style={{ background: c }} />
            ))}
          </span>
          <span className="text-xs">{t.label}</span>
        </label>
      ))}
    </div>
  );
}
