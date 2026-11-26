import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "@/App";
import { loadCustomFont } from "@/settings/customFont";
import { FONT_KEY } from "@/settings/fonts";
import { THEME_KEY } from "@/settings/themes";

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

  it("falls back to moss for an unknown stored theme", () => {
    localStorage.setItem(THEME_KEY, '"neon"');
    render(<App />);
    expect(html.dataset.theme).toBe("moss");
  });

  it("tool checkboxes show and hide widgets, keeping settings in front", async () => {
    render(<App />);
    await openSettings();
    const pomodoro = screen.getByRole("checkbox", { name: "pomodoro" });
    expect(pomodoro).toBeChecked();

    await userEvent.click(pomodoro);
    expect(screen.queryByRole("region", { name: "pomodoro.exe" })).not.toBeInTheDocument();

    await userEvent.click(pomodoro);
    expect(screen.getByRole("region", { name: "pomodoro.exe" })).toBeInTheDocument();
    const z = (name: string) => Number(screen.getByRole("region", { name }).style.zIndex);
    expect(z("settings.exe")).toBeGreaterThan(z("pomodoro.exe"));
  });

  it("video wallpaper checkbox mirrors the player toggle", async () => {
    render(<App />);
    await openSettings();
    const checkbox = screen.getByRole("checkbox", { name: "play video as wallpaper" });
    await userEvent.click(checkbox);
    expect(document.querySelector("[data-video-surface]")).toHaveAttribute("data-video-surface", "wallpaper");

    // turning it off reopens the music window even if it was closed
    await userEvent.click(screen.getByLabelText("Close lofi_hiphop_radio.mp4"));
    await userEvent.click(checkbox);
    expect(screen.getByRole("region", { name: "lofi_hiphop_radio.mp4" })).toBeVisible();
  });

  describe("fonts", () => {
    it("defaults to Space Mono", () => {
      render(<App />);
      expect(html.dataset.font).toBe("space-mono");
    });

    it("switches and remembers the font from the dropdown", async () => {
      const { unmount } = render(<App />);
      await openSettings();
      await userEvent.selectOptions(screen.getByRole("combobox", { name: "Font" }), "vt323");
      expect(html.dataset.font).toBe("vt323");
      expect(localStorage.getItem(FONT_KEY)).toBe('"vt323"');
      expect(screen.getByLabelText("Font preview").style.fontFamily).toContain("VT323");

      unmount();
      render(<App />);
      expect(html.dataset.font).toBe("vt323");
    });

    it("falls back to Space Mono for an unknown stored font", () => {
      localStorage.setItem(FONT_KEY, '"comic-sans"');
      render(<App />);
      expect(html.dataset.font).toBe("space-mono");
    });

    it("adds a custom Google Fonts link and selects it", async () => {
      render(<App />);
      await openSettings();
      await userEvent.type(
        screen.getByLabelText("Custom font URL"),
        "https://fonts.googleapis.com/css2?family=Inter:wght@400",
      );
      await userEvent.click(screen.getByRole("button", { name: "add" }));

      expect(loadCustomFont).toHaveBeenCalledWith(expect.objectContaining({ family: "Inter", kind: "stylesheet" }));
      expect(screen.getByRole("combobox", { name: "Font" })).toHaveValue("custom");
      expect(screen.getByRole("option", { name: "Custom: Inter" })).toBeInTheDocument();
      expect(html.dataset.font).toBe("custom");
      expect(html.style.getPropertyValue("--font-sans")).toContain("Inter");
    });

    it("explains invalid links without changing the font", async () => {
      render(<App />);
      await openSettings();
      await userEvent.type(screen.getByLabelText("Custom font URL"), "https://evil.example/x.css");
      await userEvent.click(screen.getByRole("button", { name: "add" }));
      expect(screen.getByRole("alert")).toHaveTextContent(/Google Fonts link or a .woff2/);
      expect(html.dataset.font).toBe("space-mono");
    });

    it("shows load errors", async () => {
      vi.mocked(loadCustomFont).mockRejectedValueOnce(new Error("Couldn't load that font file"));
      render(<App />);
      await openSettings();
      await userEvent.type(screen.getByLabelText("Custom font URL"), "https://cdn.test/broken.woff2");
      await userEvent.click(screen.getByRole("button", { name: "add" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load that font file");
      expect(html.dataset.font).toBe("space-mono");
    });

    it("switching back to a built-in font drops the custom family", async () => {
      render(<App />);
      await openSettings();
      await userEvent.type(screen.getByLabelText("Custom font URL"), "https://cdn.test/My.woff2");
      await userEvent.click(screen.getByRole("button", { name: "add" }));
      await userEvent.selectOptions(screen.getByRole("combobox", { name: "Font" }), "tiny5");
      expect(html.style.getPropertyValue("--font-sans")).toBe("");
      expect(screen.getByRole("option", { name: "Custom: My" })).toBeInTheDocument();
    });
  });
});
