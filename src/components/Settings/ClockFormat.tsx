import { DATE_FORMATS, formatDate, type DateFormat } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";
import { useClockDate } from "@/settings/clockDate";
import Checkbox from "../Basic/Checkbox";

const RADIO = "accent-[var(--color-primary)]";
// a fixed sample date so every option reads clearly
const SAMPLE = new Date(2026, 10, 26);

export default function ClockFormat() {
  const { hour12, setHour12 } = useAppearance();
  const [date, setDate] = useClockDate();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4" role="radiogroup" aria-label="Time format">
        {[
          { value: true, label: "12hr" },
          { value: false, label: "24hr" },
        ].map((o) => (
          <label key={o.label} className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="clock-format"
              className={RADIO}
              checked={hour12 === o.value}
              onChange={() => setHour12(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>

      <Checkbox checked={date.show} onChange={(show) => setDate({ show })}>
        show date
      </Checkbox>

      {date.show && (
        <div className="flex flex-col gap-1" role="radiogroup" aria-label="Date format">
          {DATE_FORMATS.map((f: DateFormat) => (
            <label key={f} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="date-format"
                className={RADIO}
                checked={date.format === f}
                onChange={() => setDate({ format: f })}
              />
              {formatDate(SAMPLE, f)}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
