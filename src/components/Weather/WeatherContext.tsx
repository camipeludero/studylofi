import { createContext, use, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Place, Unit } from "./weatherApi";

export const PLACE_KEY = "studylofi.weather.place";
export const UNIT_KEY = "studylofi.weather.unit";

type WeatherPrefs = {
  place: Place | null;
  setPlace: (place: Place | null) => void;
  unit: Unit;
  setUnit: (unit: Unit) => void;
};

const WeatherContext = createContext<WeatherPrefs | null>(null);

/** Location + unit, shared by the weather widget and Settings. */
export function WeatherProvider({ children }: { children: ReactNode }) {
  const [place, setPlace] = useLocalStorage<Place | null>(PLACE_KEY, null);
  const [unit, setUnit] = useLocalStorage<Unit>(UNIT_KEY, "celsius");
  return <WeatherContext value={{ place, setPlace, unit, setUnit }}>{children}</WeatherContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWeatherPrefs() {
  const ctx = use(WeatherContext);
  if (!ctx) throw new Error("useWeatherPrefs must be used inside WeatherProvider");
  return ctx;
}
