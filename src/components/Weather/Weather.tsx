import { useEffect, useState } from "react";
import refreshIcon from "@/assets/icons/refresh.svg";
import { formatClock } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";
import MaskIcon from "../Basic/MaskIcon";
import { WindowFooter } from "../Basic/Window";
import PlaceForm from "./PlaceForm";
import { useWeatherPrefs } from "./WeatherContext";
import { describeWeather, fetchConditions, type Conditions } from "./weatherApi";

const REFRESH_MS = 15 * 60_000;
type Reading = Conditions & { at: Date };

/** Current conditions from Open-Meteo (free, no API key). Unit and location live in Settings. */
export default function Weather() {
  const { place, setPlace, unit } = useWeatherPrefs();
  const [reading, setReading] = useState<Reading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshes, setRefreshes] = useState(0);
  const { hour12 } = useAppearance();

  useEffect(() => {
    if (!place) return;
    const controller = new AbortController();
    const load = () =>
      fetchConditions(place, unit, controller.signal)
        .then((c) => {
          setReading({ ...c, at: new Date() });
          setError(null);
        })
        .catch((e: unknown) => {
          if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Couldn't load the weather");
        });
    void load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      controller.abort();
      clearInterval(id);
    };
  }, [place, unit, refreshes]);

  if (!place) {
    return (
      <div className="p-4">
        <PlaceForm onPlace={setPlace} autoLocate prompt="Where are you working from today?" />
      </div>
    );
  }

  const look = reading && describeWeather(reading.code, reading.isDay);
  return (
    <>
      <div className="flex flex-auto items-center justify-center gap-[clamp(0.75rem,5cqmin,3rem)] px-4 py-5 text-ink">
        {look ? (
          <>
            <MaskIcon src={look.icon} className="size-[clamp(3rem,22cqmin,12rem)] text-primary" />
            <div className="flex min-w-0 flex-col">
              <span className="text-[clamp(2rem,14cqmin,8rem)] leading-none text-primary tabular-nums" aria-label="Temperature">
                {Math.round(reading.temperature)}°{unit === "celsius" ? "C" : "F"}
              </span>
              <span className="text-[clamp(0.875rem,4cqmin,2rem)]">{look.label}</span>
              <span className="truncate text-xs opacity-80">{place.name}</span>
            </div>
          </>
        ) : (
          <p className="text-sm" role={error ? "alert" : undefined}>
            {error ?? "loading…"}
          </p>
        )}
      </div>
      <WindowFooter>
        <span className="truncate">{reading ? `updated ${formatClock(reading.at, { hour12 })}` : ""}</span>
        <button
          type="button"
          className="win-btn ml-auto inline-flex size-[22px] shrink-0 items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5 text-border"
          aria-label="Refresh weather"
          onClick={() => setRefreshes((r) => r + 1)}
        >
          <MaskIcon src={refreshIcon} className="size-4" />
        </button>
      </WindowFooter>
    </>
  );
}
