import { useAppearance } from "@/settings/AppearanceContext";

const LEGEND = "mb-2 text-xs tracking-wider text-primary uppercase";

export default function ClockFormat() {
  const { hour12, setHour12 } = useAppearance();
  return (
    <fieldset>
      <legend className={LEGEND}>clock</legend>
      <div className="flex gap-4">
        {[
          { value: true, label: "12hr" },
          { value: false, label: "24hr" },
        ].map((o) => (
          <label key={o.label} className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="clock-format"
              className="accent-[var(--color-primary)]"
              checked={hour12 === o.value}
              onChange={() => setHour12(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
