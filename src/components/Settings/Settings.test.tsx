import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { SCENE_KEY } from "@/components/Player/VideoContext";
import { loadCustomFont } from "@/settings/customFont";
import { FONT_KEY } from "@/settings/fonts";
import { PLACE_KEY } from "@/components/Weather/WeatherContext";
import { BACKGROUND_KEY, THEME_BACKGROUND } from "@/settings/backgrounds";
import { THEME_KEY } from "@/settings/themes";
import { OPEN_SECTIONS_KEY } from "./Settings";

vi.mock("@/components/Player/youtube", () => ({ loadYouTubeApi: () => new Promise(() => {}) }));
// network font loading is out of scope here; parseFontUrl stays real
vi.mock("@/settings/customFont", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/settings/customFont")>()),
  loadCustomFont: vi.fn().mockResolvedValue(undefined),
}));

const openSettings = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  await userEvent.click(screen.getByRole("menuitem", { name: "Settings" }));
  return screen.getByRole("region", { name: "settings.exe" });
};
const html = document.documentElement;

describe("<Settings />", () => {
  it("defaults to the moss theme", () => {
    render(<App />);
    expect(html.dataset.theme).toBe("moss");
  });

  it("switches and remembers the theme", async () => {
    const { unmount } = render(<App />);
    await openSettings();
    const midnight = screen.getByRole("radio", { name: "midnight" });
    await userEvent.click(midnight);
    expect(midnight).toBeChecked();
    expect(html.dataset.theme).toBe("midnight");
    expect(localStorage.getItem(THEME_KEY)).toBe('"midnight"');

    unmount();
    render(<App />);
    expect(html.dataset.theme).toBe("midnight");
  });

  describe("collapsible sections", () => {
    const details = (title: string) => screen.getByText(title, { selector: "summary" }).closest("details")!;

    it("starts with only themes open", async () => {
      render(<App />);
      await openSettings();
      expect(details("themes")).toHaveAttribute("open");
      expect(details("fonts")).not.toHaveAttribute("open");
    });

    it("opens and closes sections and remembers them", async () => {
      const { unmount } = render(<App />);
      await openSettings();
      await userEvent.click(screen.getByText("fonts", { selector: "summary" }));
      expect(details("fonts")).toHaveAttribute("open");
      await userEvent.click(screen.getByText("themes", { selector: "summary" }));
      expect(details("themes")).not.toHaveAttribute("open");
      expect(JSON.parse(localStorage.getItem(OPEN_SECTIONS_KEY)!)).toEqual(["fonts"]);

      unmount();
      render(<App />);
      await openSettings();
      expect(details("fonts")).toHaveAttribute("open");
      expect(details("themes")).not.toHaveAttribute("open");
    });

    it("shows the scene section now that there are scenes", async () => {
      render(<App />);
      await openSettings();
      expect(screen.getByText("scene", { selector: "summary" })).toBeInTheDocument();
    });
  });

  describe("weather", () => {
    const fetchMock = vi.fn((url: string) =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve(
            url.includes("geocoding-api")
              ? { results: [{ name: "Lisbon", country: "Portugal", latitude: 38.7, longitude: -9.1 }] }
              : { current: { temperature_2m: url.includes("fahrenheit") ? 68 : 20, weather_code: 0, is_day: 1 } },
          ),
      } as Response),
    );
    afterEach(() => vi.unstubAllGlobals());

    const openWeather = async () => {
      await userEvent.click(screen.getByRole("button", { name: "Start" }));
      await userEvent.click(screen.getByRole("menuitem", { name: /Widgets/ }));
      await userEvent.click(screen.getByRole("menuitem", { name: "Weather" }));
    };

    it("unit and location live in the widget's settings and update it", async () => {
      vi.stubGlobal("fetch", fetchMock);
      localStorage.setItem(PLACE_KEY, JSON.stringify({ name: "Here", latitude: 1, longitude: 2 }));
      render(<App />);
      await openWeather();
      expect(await screen.findByLabelText("Temperature")).toHaveTextContent("20°C");

      await userEvent.click(screen.getByRole("button", { name: "weather.exe settings" }));
      await userEvent.click(screen.getByRole("radio", { name: "°F" }));
      expect(await screen.findByText("68°F")).toBeInTheDocument();

      await userEvent.type(screen.getByLabelText("City"), "Lisbon");
      await userEvent.click(screen.getByRole("button", { name: "search" }));
      expect(await screen.findByLabelText("Weather location")).toHaveTextContent("Lisbon, Portugal");
      expect(screen.getByText("Lisbon, Portugal", { selector: "span.truncate" })).toBeInTheDocument();
    });

    it("the widget no longer has unit or city buttons", async () => {
      vi.stubGlobal("fetch", fetchMock);
      localStorage.setItem(PLACE_KEY, JSON.stringify({ name: "Here", latitude: 1, longitude: 2 }));
      render(<App />);
      await openWeather();
      await screen.findByLabelText("Temperature");
      expect(screen.queryByLabelText(/Show Fahrenheit|Show Celsius/)).not.toBeInTheDocument();
      expect(screen.queryByLabelText("Change location")).not.toBeInTheDocument();
      expect(screen.getByLabelText("Refresh weather")).toBeInTheDocument();
    });
  });

  describe("background scenes", () => {
    const scene = () => document.querySelector("[data-scene]");

    it("moss shows the rainy arches scene by default", () => {
      render(<App />);
      expect(scene()?.tagName).toBe("CANVAS");
      expect(scene()).toHaveAttribute("data-scene", "rainy-arches");
    });

    it("has no third-party (copyrighted) scenes", async () => {
      render(<App />);
      await openSettings();
      expect(screen.queryByRole("radio", { name: "rainy window" })).not.toBeInTheDocument();
      expect(screen.queryByText(/art:/)).not.toBeInTheDocument();
    });

    it("shows the still frame when reduced motion is on", () => {
      const spy = vi.spyOn(window, "matchMedia").mockImplementation(
        (query: string) =>
          ({
            matches: query.includes("prefers-reduced-motion"),
            media: query,
            addEventListener: () => {},
            removeEventListener: () => {},
          }) as unknown as MediaQueryList,
      );
      try {
        render(<App />);
        // procedural scenes render a still frame instead of animating
        expect(scene()?.tagName).toBe("CANVAS");
      } finally {
        spy.mockRestore();
      }
    });

    it("each theme shows its own scene; an explicit scene overrides", async () => {
      render(<App />);
      await openSettings();
      await userEvent.click(screen.getByRole("radio", { name: "pink" }));
      expect(scene()).toHaveAttribute("data-scene", THEME_BACKGROUND.pink);

      await userEvent.click(screen.getByRole("radio", { name: "rainy arches" }));
      expect(scene()).toHaveAttribute("data-scene", "rainy-arches");
      expect(localStorage.getItem(BACKGROUND_KEY)).toBe('"rainy-arches"');
    });

    it("choosing pattern removes the scene", async () => {
      render(<App />);
      await openSettings();
      await userEvent.click(screen.getByRole("radio", { name: "pattern" }));
      expect(scene()).toBeNull();
    });

    it("the video wallpaper takes priority over the scene", async () => {
      localStorage.setItem("studylofi.videoWallpaper", "true");
      render(<App />);
      expect(scene()).toBeNull();
    });
  });

  describe("video sets (video_player.exe ⚙)", () => {
    it("switches the video set and remembers it", async () => {
      const { unmount } = render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "video_player.exe settings" }));
      await userEvent.click(screen.getByRole("radio", { name: "games" }));
      expect(screen.getByTestId("video-cover").style.backgroundImage).toContain("YqU0N7N9JSs");
      expect(localStorage.getItem(SCENE_KEY)).toBe('"games"');

      unmount();
      render(<App />);
      expect(screen.getByTestId("video-cover").style.backgroundImage).toContain("YqU0N7N9JSs");
    });
  });

  describe("music (radio.exe ⚙)", () => {
    it("is internet radio with mood icons, independent from the video", async () => {
      render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "radio.exe settings" }));
      await userEvent.click(screen.getByRole("radio", { name: "jazz" }));
      expect(screen.getByLabelText("Now playing")).toHaveTextContent("Radio Swiss Jazz");
      // the video set is untouched
      expect(screen.getByTestId("video-cover").style.backgroundImage).toContain("rFZHOHl-L8A");
      expect(screen.getByRole("radio", { name: "favorites" })).toBeDisabled();
    });
  });

  it("offers the vaporwave theme", async () => {
    render(<App />);
    await openSettings();
    await userEvent.click(screen.getByRole("radio", { name: "vaporwave" }));
    expect(html.dataset.theme).toBe("vaporwave");
  });

  it("falls back to moss for an unknown stored theme", () => {
    localStorage.setItem(THEME_KEY, '"neon"');
    render(<App />);
    expect(html.dataset.theme).toBe("moss");
  });

  it("has no credit text in its footer", async () => {
    render(<App />);
    const settings = await openSettings();
    expect(settings.querySelector(".win-footer")).toBeEmptyDOMElement();
  });

  it("has no tools section (the Start menu handles widgets)", async () => {
    render(<App />);
    await openSettings();
    expect(screen.queryByText("tools")).not.toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: "pomodoro" })).not.toBeInTheDocument();
  });

  it("video wallpaper checkbox mirrors the player toggle", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "video_player.exe settings" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "play video as wallpaper" }));
    expect(document.querySelector("[data-video-surface]")).toHaveAttribute("data-video-surface", "wallpaper");
    // the video window tucks away (minimized), and its settings with it
    expect(screen.getByRole("button", { name: "Video as wallpaper", hidden: true })).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps only the global settings; widgets have their own", async () => {
    render(<App />);
    const settings = await openSettings();
    const titles = [...settings.querySelectorAll("summary")].map((s) => s.textContent);
    expect(titles).toEqual(["themes", "scene", "fonts"]);
  });

  describe("fonts", () => {
    const pick = async (name: RegExp) => {
      await userEvent.click(screen.getByRole("button", { name: "Font" }));
      await userEvent.click(screen.getByRole("option", { name }));
    };
    const addCustom = async (url: string) => {
      await pick(/Custom font…/);
      await userEvent.type(screen.getByLabelText("Custom font URL"), url);
      await userEvent.click(screen.getByRole("button", { name: "add" }));
    };

    it("defaults to Space Mono", () => {
      render(<App />);
      expect(html.dataset.font).toBe("space-mono");
    });

    it("previews every option in its own font", async () => {
      render(<App />);
      await openSettings();
      await userEvent.click(screen.getByRole("button", { name: "Font" }));
      const vt = screen.getByRole("option", { name: /VT323/ });
      expect(vt.querySelector("span")!.style.fontFamily).toContain("VT323");
      expect(screen.getByRole("option", { name: /Space Mono/ })).toHaveAttribute("aria-selected", "true");
    });

    it("switches and remembers the font", async () => {
      const { unmount } = render(<App />);
      await openSettings();
      await pick(/VT323/);
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Font" })).toHaveTextContent("VT323");
      expect(html.dataset.font).toBe("vt323");
      expect(localStorage.getItem(FONT_KEY)).toBe('"vt323"');

      unmount();
      render(<App />);
      expect(html.dataset.font).toBe("vt323");
    });

    it("falls back to Space Mono for an unknown stored font", () => {
      localStorage.setItem(FONT_KEY, '"comic-sans"');
      render(<App />);
      expect(html.dataset.font).toBe("space-mono");
    });

    it("the URL input only appears after choosing Custom font…", async () => {
      render(<App />);
      await openSettings();
      expect(screen.queryByLabelText("Custom font URL")).not.toBeInTheDocument();
      await pick(/Custom font…/);
      expect(screen.getByLabelText("Custom font URL")).toHaveFocus();
      await userEvent.click(screen.getByRole("button", { name: "cancel" }));
      expect(screen.queryByLabelText("Custom font URL")).not.toBeInTheDocument();
    });

    it("adds a custom Google Fonts link and selects it", async () => {
      render(<App />);
      await openSettings();
      await addCustom("https://fonts.googleapis.com/css2?family=Inter:wght@400");

      expect(loadCustomFont).toHaveBeenCalledWith(expect.objectContaining({ family: "Inter", kind: "stylesheet" }));
      expect(screen.queryByLabelText("Custom font URL")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Font" })).toHaveTextContent("Custom: Inter");
      expect(html.dataset.font).toBe("custom");
      expect(html.style.getPropertyValue("--font-sans")).toContain("Inter");
    });

    it("explains invalid links without changing the font", async () => {
      render(<App />);
      await openSettings();
      await addCustom("https://evil.example/x.css");
      expect(screen.getByRole("alert")).toHaveTextContent(/Google Fonts link or a .woff2/);
      expect(html.dataset.font).toBe("space-mono");
    });

    it("shows load errors", async () => {
      vi.mocked(loadCustomFont).mockRejectedValueOnce(new Error("Couldn't load that font file"));
      render(<App />);
      await openSettings();
      await addCustom("https://cdn.test/broken.woff2");
      expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load that font file");
      expect(html.dataset.font).toBe("space-mono");
    });

    it("switching back to a built-in font keeps the custom option available", async () => {
      render(<App />);
      await openSettings();
      await addCustom("https://cdn.test/My.woff2");
      await pick(/Tiny5/);
      expect(html.style.getPropertyValue("--font-sans")).toBe("");
      await userEvent.click(screen.getByRole("button", { name: "Font" }));
      expect(screen.getByRole("option", { name: /Custom: My/ })).toBeInTheDocument();
    });
  });
});
