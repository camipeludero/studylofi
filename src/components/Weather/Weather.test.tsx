import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppearanceProvider } from "@/settings/AppearanceContext";
import Weather, { PLACE_KEY, UNIT_KEY } from "./Weather";

const json = (body: unknown, ok = true) => Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) } as Response);
const fetchMock = vi.fn((url: string) => {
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
      <Weather />
    </AppearanceProvider>,
  );

describe("<Weather />", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock));
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockClear();
  });

  it("asks for a place first", () => {
    renderWeather();
    expect(screen.getByLabelText("City")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "use my location" })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("searches a city, shows conditions and remembers the place", async () => {
    renderWeather();
    await userEvent.type(screen.getByLabelText("City"), "Buenos Aires");
    await userEvent.click(screen.getByRole("button", { name: "search" }));

    expect(await screen.findByLabelText("Temperature")).toHaveTextContent("22°C");
    expect(screen.getByText("partly cloudy")).toBeInTheDocument();
    expect(screen.getByText("Buenos Aires, Argentina")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(PLACE_KEY)!)).toMatchObject({ name: "Buenos Aires, Argentina", latitude: -34.6 });
  });

  it("explains when a city isn't found", async () => {
    renderWeather();
    await userEvent.type(screen.getByLabelText("City"), "Nowhere");
    await userEvent.click(screen.getByRole("button", { name: "search" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't find that city");
  });

  it("switches to Fahrenheit and refetches", async () => {
    localStorage.setItem(PLACE_KEY, JSON.stringify({ name: "Here", latitude: 1, longitude: 2 }));
    renderWeather();
    expect(await screen.findByLabelText("Temperature")).toHaveTextContent("22°C");
    await userEvent.click(screen.getByLabelText("Show Fahrenheit"));
    expect(await screen.findByText("72°F")).toBeInTheDocument();
    expect(localStorage.getItem(UNIT_KEY)).toBe('"fahrenheit"');
  });

  it("uses the browser location when allowed", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition: (ok: PositionCallback) => ok({ coords: { latitude: 10, longitude: 20 } } as GeolocationPosition) },
    });
    renderWeather();
    await userEvent.click(screen.getByRole("button", { name: "use my location" }));
    expect(await screen.findByLabelText("Temperature")).toBeInTheDocument();
    expect(fetchMock.mock.calls.at(-1)?.[0]).toContain("latitude=10");
  });

  it("explains a denied location", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition: (_ok: PositionCallback, fail: PositionErrorCallback) => fail({} as GeolocationPositionError) },
    });
    renderWeather();
    await userEvent.click(screen.getByRole("button", { name: "use my location" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Location permission was denied");
  });

  it("shows service errors", async () => {
    fetchMock.mockImplementationOnce(() => json({}, false));
    localStorage.setItem(PLACE_KEY, JSON.stringify({ name: "Here", latitude: 1, longitude: 2 }));
    renderWeather();
    expect(await screen.findByRole("alert")).toHaveTextContent("Weather service error (500)");
  });

  it("change location goes back to the form", async () => {
    localStorage.setItem(PLACE_KEY, JSON.stringify({ name: "Here", latitude: 1, longitude: 2 }));
    renderWeather();
    await screen.findByLabelText("Temperature");
    await userEvent.click(screen.getByLabelText("Change location"));
    expect(screen.getByLabelText("City")).toBeInTheDocument();
  });
});
