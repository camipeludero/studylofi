import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppearanceProvider } from "@/settings/AppearanceContext";
import Weather from "./Weather";
import { PLACE_KEY, WeatherProvider } from "./WeatherContext";

const json = (body: unknown, ok = true) => Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) } as Response);
const fetchMock = vi.fn((url: string) => {
  if (url.includes("nominatim")) {
    return url.includes("lat=99") ? json({}, false) : json({ address: { city: "Paris", country: "France" } });
  }
  if (url.includes("geocoding-api")) {
    return url.includes("Nowhere")
      ? json({})
      : json({ results: [{ name: "Buenos Aires", country: "Argentina", latitude: -34.6, longitude: -58.4 }] });
  }
  const fahrenheit = url.includes("temperature_unit=fahrenheit");
  return json({ current: { temperature_2m: fahrenheit ? 71.6 : 22.2, weather_code: 2, is_day: 1 } });
});

const renderWeather = () =>
  render(
    <AppearanceProvider>
      <WeatherProvider>
        <Weather />
      </WeatherProvider>
    </AppearanceProvider>,
  );

describe("<Weather />", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock));
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockClear();
  });

  const allowLocation = () =>
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition: (ok: PositionCallback) => ok({ coords: { latitude: 10, longitude: 20 } } as GeolocationPosition) },
    });
  const denyLocation = () =>
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition: (_ok: PositionCallback, fail: PositionErrorCallback) => fail({} as GeolocationPositionError) },
    });

  it("uses the browser location by default, named via reverse geocoding", async () => {
    allowLocation();
    renderWeather();
    expect(await screen.findByLabelText("Temperature")).toHaveTextContent("22°C");
    expect(fetchMock.mock.calls.at(-1)?.[0]).toContain("latitude=10");
    expect(screen.getByText("Paris, France")).toBeInTheDocument();
  });

  it("falls back to 'your location' when the place name lookup fails", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition: (ok: PositionCallback) => ok({ coords: { latitude: 99, longitude: 1 } } as GeolocationPosition) },
    });
    renderWeather();
    expect(await screen.findByText("your location")).toBeInTheDocument();
  });

  it("falls back to the city search when location is denied", async () => {
    denyLocation();
    renderWeather();
    expect(await screen.findByRole("alert")).toHaveTextContent("Location permission was denied");
    expect(screen.getByLabelText("City")).toBeInTheDocument();
  });

  it("falls back to the city search when location isn't available", async () => {
    vi.stubGlobal("navigator", { userAgent: "test" });
    renderWeather();
    expect(await screen.findByRole("alert")).toHaveTextContent("Location isn't available");
  });

  it("searches a city, shows conditions and remembers the place", async () => {
    denyLocation();
    renderWeather();
    await userEvent.type(await screen.findByLabelText("City"), "Buenos Aires");
    await userEvent.click(screen.getByRole("button", { name: "search" }));

    expect(await screen.findByLabelText("Temperature")).toHaveTextContent("22°C");
    expect(screen.getByText("partly cloudy")).toBeInTheDocument();
    expect(screen.getByText("Buenos Aires, Argentina")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(PLACE_KEY)!)).toMatchObject({ name: "Buenos Aires, Argentina", latitude: -34.6 });
  });

  it("explains when a city isn't found", async () => {
    denyLocation();
    renderWeather();
    await userEvent.type(await screen.findByLabelText("City"), "Nowhere");
    await userEvent.click(screen.getByRole("button", { name: "search" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't find that city");
  });

  it("names a previously saved 'your location'", async () => {
    localStorage.setItem(PLACE_KEY, JSON.stringify({ name: "your location", latitude: 10, longitude: 20 }));
    renderWeather();
    expect(await screen.findByText("Paris, France")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(PLACE_KEY)!).name).toBe("Paris, France");
  });

  it("shows service errors", async () => {
    fetchMock.mockImplementationOnce(() => json({}, false));
    localStorage.setItem(PLACE_KEY, JSON.stringify({ name: "Here", latitude: 1, longitude: 2 }));
    renderWeather();
    expect(await screen.findByRole("alert")).toHaveTextContent("Weather service error (500)");
  });
});
