import PlaceForm from "../Weather/PlaceForm";
import { useWeatherPrefs } from "../Weather/WeatherContext";

export default function WeatherSettings() {
  const { place, setPlace, unit, setUnit } = useWeatherPrefs();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4" role="radiogroup" aria-label="Temperature unit">
        {(
          [
            ["celsius", "°C"],
            ["fahrenheit", "°F"],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="weather-unit"
              className="accent-[var(--color-primary)]"
              checked={unit === value}
              onChange={() => setUnit(value)}
            />
            {label}
          </label>
        ))}
      </div>
      <p className="text-xs">
        location: <span aria-label="Weather location">{place?.name ?? "not set"}</span>
      </p>
      <PlaceForm onPlace={setPlace} />
      <p className="text-[0.625rem] opacity-70">weather: Open-Meteo · place names: © OpenStreetMap contributors</p>
    </div>
  );
}
