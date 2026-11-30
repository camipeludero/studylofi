import { useWeatherPrefs } from "@/components/Weather/WeatherContext";
import { useConditions } from "@/components/Weather/useConditions";
import { describeWeather } from "@/components/Weather/weatherApi";
import { useNow } from "@/hooks/useNow";
import Tile from "./Tile";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
const STRIP = "grid grid-cols-7 rounded-[6px] bg-bar py-0.5 text-center text-[0.6rem] text-on-bar";

/** Week strip (Monday first), today's date and the weather. */
export default function DateWeatherTile({ onOpen }: { onOpen: () => void }) {
  const now = useNow(60_000);
  const { place, unit } = useWeatherPrefs();
  const { reading } = useConditions(place, unit);
  const todayIdx = (now.getDay() + 6) % 7;
  const week = LETTERS.map((_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayIdx + i));
  const look = reading && describeWeather(reading.code, reading.isDay);

  return (
    <Tile label="weather" onOpen={onOpen} className="h-36 p-2">
      <div className={STRIP} aria-hidden="true">
        {LETTERS.map((l, i) => (
          <span key={i} className={i === todayIdx ? "font-bold underline" : ""}>
            {l}
          </span>
        ))}
      </div>
      <div className="flex flex-1 items-center gap-2">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-[6px] bg-bar text-2xl text-on-bar tabular-nums">
          {now.getDate()}
        </span>
        <div className="flex min-w-0 flex-col leading-tight">
          <span className="text-[0.7rem]">{now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
          {reading ? (
            <>
              <span className="text-lg font-bold tabular-nums" aria-label="Temperature">
                {Math.round(reading.temperature)}°{unit === "celsius" ? "C" : "F"}
              </span>
              <span className="truncate text-[0.65rem] opacity-80">{look?.label}</span>
            </>
          ) : (
            <span className="text-[0.7rem] opacity-80">{place ? "loading…" : "set your place"}</span>
          )}
        </div>
      </div>
      <div className={STRIP} aria-hidden="true">
        {week.map((d) => (
          <span key={d.getTime()}>{String(d.getDate()).padStart(2, "0")}</span>
        ))}
      </div>
    </Tile>
  );
}
