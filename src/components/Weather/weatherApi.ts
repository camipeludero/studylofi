import cloudMoon from "@/assets/icons/weather/cloud-moon.svg";
import cloudRain from "@/assets/icons/weather/cloud-rain.svg";
import cloudSun from "@/assets/icons/weather/cloud-sun.svg";
import cloud from "@/assets/icons/weather/cloud.svg";
import moon from "@/assets/icons/weather/moon.svg";
import snowflake from "@/assets/icons/weather/snowflake.svg";
import sun from "@/assets/icons/weather/sun.svg";
import wind from "@/assets/icons/weather/wind.svg";
import zap from "@/assets/icons/weather/zap.svg";

export type Unit = "celsius" | "fahrenheit";
export type Place = { name: string; latitude: number; longitude: number };
export type Conditions = { temperature: number; code: number; isDay: boolean };

/** WMO weather code -> label + pixel icon (Open-Meteo uses WMO codes). */
export function describeWeather(code: number, isDay: boolean): { label: string; icon: string } {
  if (code === 0) return { label: "clear", icon: isDay ? sun : moon };
  if (code === 1) return { label: "mostly clear", icon: isDay ? sun : moon };
  if (code === 2) return { label: "partly cloudy", icon: isDay ? cloudSun : cloudMoon };
  if (code === 3) return { label: "overcast", icon: cloud };
  if (code === 45 || code === 48) return { label: "fog", icon: wind };
  if (code >= 51 && code <= 57) return { label: "drizzle", icon: cloudRain };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: "rain", icon: cloudRain };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: "snow", icon: snowflake };
  if (code >= 95) return { label: "thunderstorm", icon: zap };
  return { label: "unknown", icon: cloud };
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Weather service error (${res.status})`);
  return (await res.json()) as T;
}

export async function fetchConditions(place: Place, unit: Unit, signal?: AbortSignal): Promise<Conditions> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: "temperature_2m,weather_code,is_day",
    temperature_unit: unit,
  });
  const data = await getJson<{ current: { temperature_2m: number; weather_code: number; is_day: number } }>(
    `https://api.open-meteo.com/v1/forecast?${params}`,
    signal,
  );
  return { temperature: data.current.temperature_2m, code: data.current.weather_code, isDay: data.current.is_day === 1 };
}

/** First match for a city name, or null. */
export async function searchPlace(name: string): Promise<Place | null> {
  const params = new URLSearchParams({ name: name.trim(), count: "1", language: "en", format: "json" });
  const data = await getJson<{ results?: { name: string; country?: string; latitude: number; longitude: number }[] }>(
    `https://geocoding-api.open-meteo.com/v1/search?${params}`,
  );
  const hit = data.results?.[0];
  return hit ? { name: hit.country ? `${hit.name}, ${hit.country}` : hit.name, latitude: hit.latitude, longitude: hit.longitude } : null;
}

/** "City, Country" for coordinates via OpenStreetMap Nominatim (one lookup per location request), or null. */
export async function placeName(latitude: number, longitude: number): Promise<string | null> {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: "json",
    zoom: "10",
    "accept-language": "en",
  });
  try {
    const data = await getJson<{ address?: Record<string, string | undefined> }>(
      `https://nominatim.openstreetmap.org/reverse?${params}`,
    );
    const a = data.address ?? {};
    const local = a.city ?? a.town ?? a.village ?? a.municipality ?? a.state;
    if (!local) return null;
    return a.country ? `${local}, ${a.country}` : local;
  } catch {
    return null;
  }
}

function coordinates(): Promise<GeolocationCoordinates> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("Location isn't available in this browser"));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      () => reject(new Error("Location permission was denied")),
      { maximumAge: 30 * 60_000, timeout: 10_000 },
    );
  });
}

/** Name used when reverse geocoding fails; WeatherProvider retries these later. */
export const UNNAMED_PLACE = "your location";

/** Browser location, named via reverse geocoding (UNNAMED_PLACE if the name lookup fails). */
export async function currentPosition(): Promise<Place> {
  const { latitude, longitude } = await coordinates();
  return { name: (await placeName(latitude, longitude)) ?? UNNAMED_PLACE, latitude, longitude };
}
