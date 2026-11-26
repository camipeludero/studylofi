import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { formatClock } from "@/lib/time";
import { useAppearance } from "@/settings/AppearanceContext";
import CustomIcon from "../Basic/CustomIcon";
import MaskIcon from "../Basic/MaskIcon";
import { WindowFooter } from "../Basic/Window";
import { currentPosition, describeWeather, fetchConditions, searchPlace, type Conditions, type Place, type Unit } from "./weatherApi";

export const PLACE_KEY = "studylofi.weather.place";
export const UNIT_KEY = "studylofi.weather.unit";
const REFRESH_MS = 15 * 60_000;
const FIELD = "field min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink placeholder:text-primary";
const BTN = "bevel-btn shrink-0 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";

type Reading = Conditions & { at: Date };

function PlaceForm({ onPlace, autoLocate }: { onPlace: (place: Place) => void; autoLocate: boolean }) {
  const [city, setCity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(autoLocate);
  const started = useRef(false);

  const attempt = async (find: () => Promise<Place | null>) => {
    setBusy(true);
    setError(null);
    try {
      const place = await find();
      if (place) onPlace(place);
      else setError("Couldn't find that city");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  // first run: use the browser location by default; the city search is the fallback
  useEffect(() => {
    if (!autoLocate || started.current) return;
    started.current = true;
    void attempt(currentPosition);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  if (busy && autoLocate && !error) {
    return <p className="p-4 text-sm text-ink">finding your location…</p>;
  }

  return (
    <div className="flex flex-col gap-2 p-4 text-sm text-ink">
      <p>Where are you studying today?</p>
      <form
        className="flex gap-2"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void attempt(() => searchPlace(city));
        }}
      >
        <input aria-label="City" placeholder="City" className={FIELD} value={city} onChange={(e) => setCity(e.target.value)} />
        <button type="submit" className={BTN} disabled={!city.trim() || busy}>
          search
        </button>
      </form>
      <button type="button" className={BTN} disabled={busy} onClick={() => void attempt(currentPosition)}>
        use my location
      </button>
      {error && (
        <p role="alert" className="text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

/** Current conditions from Open-Meteo (free, no API key). */
export default function Weather() {
  const [place, setPlace] = useLocalStorage<Place | null>(PLACE_KEY, null);
  const [unit, setUnit] = useLocalStorage<Unit>(UNIT_KEY, "celsius");
  const [reading, setReading] = useState<Reading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshes, setRefreshes] = useState(0);
  // auto-locate on first run only, not after "change location"
  const [autoLocate, setAutoLocate] = useState(true);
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

  if (!place) return <PlaceForm onPlace={setPlace} autoLocate={autoLocate} />;

  const look = reading && describeWeather(reading.code, reading.isDay);
  return (
    <>
      <div className="flex flex-auto items-center justify-center gap-[clamp(0.75rem,5cqi,3rem)] px-4 py-5 text-ink">
        {look ? (
          <>
            <MaskIcon src={look.icon} className="size-[clamp(3rem,22cqi,12rem)] text-primary" />
            <div className="flex flex-col">
              <span className="text-[clamp(2rem,14cqi,8rem)] leading-none text-primary tabular-nums" aria-label="Temperature">
                {Math.round(reading.temperature)}°{unit === "celsius" ? "C" : "F"}
              </span>
              <span className="text-[clamp(0.875rem,4cqi,2rem)]">{look.label}</span>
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
        <span className="truncate">{reading ? `updated ${formatClock(reading.at, { hour12 })}` : place.name}</span>
        <div className="ml-auto flex shrink-0 gap-1">
          <button
            type="button"
            className="win-btn rounded-[3px] border-2 border-border bg-surface px-1 text-ink"
            aria-label={`Show ${unit === "celsius" ? "Fahrenheit" : "Celsius"}`}
            onClick={() => setUnit(unit === "celsius" ? "fahrenheit" : "celsius")}
          >
            °{unit === "celsius" ? "F" : "C"}
          </button>
          <button
            type="button"
            className="win-btn rounded-[3px] border-2 border-border bg-surface px-1 text-ink"
            aria-label="Refresh weather"
            onClick={() => setRefreshes((r) => r + 1)}
          >
            <CustomIcon name="undo" color="var(--color-border)" className="size-4" />
          </button>
          <button
            type="button"
            className="win-btn rounded-[3px] border-2 border-border bg-surface px-1 text-ink"
            aria-label="Change location"
            onClick={() => {
              setAutoLocate(false);
              setPlace(null);
              setReading(null);
            }}
          >
            city
          </button>
        </div>
      </WindowFooter>
    </>
  );
}
