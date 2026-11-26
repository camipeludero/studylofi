import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "@/App";
import { THEME_KEY } from "@/settings/themes";

vi.mock("@/components/Player/youtube", () => ({ loadYouTubeApi: () => new Promise(() => {}) }));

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
});
