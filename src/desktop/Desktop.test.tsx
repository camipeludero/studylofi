import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { WALLPAPER_KEY } from "@/components/Player/VideoContext";
import { WINDOWS_KEY } from "./WindowManager";

// the music widget would inject the YouTube script; not needed here
vi.mock("@/components/Player/youtube", () => ({ loadYouTubeApi: () => new Promise(() => {}) }));

const taskbar = () => within(screen.getByRole("navigation", { name: "Open windows" }));
const openStartWidget = async (label: string) => {
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  await userEvent.click(screen.getByRole("menuitem", { name: /Widgets/ }));
  await userEvent.click(screen.getByRole("menuitem", { name: label }));
};

describe("<Desktop />", () => {
  beforeEach(() => localStorage.clear());

  it("opens video, music, todo and pomodoro by default with taskbar tabs", () => {
    render(<App />);
    expect(screen.getByRole("region", { name: "video_player.exe" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "radio.exe" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "todo_list.exe" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "pomodoro.exe" })).toBeInTheDocument();
    expect(taskbar().getAllByRole("button")).toHaveLength(4);
  });

  it("closed windows can be reopened from the Start menu", async () => {
    render(<App />);
    await userEvent.click(screen.getByLabelText("Close pomodoro.exe"));
    expect(screen.queryByRole("region", { name: "pomodoro.exe" })).not.toBeInTheDocument();
    expect(taskbar().queryByRole("button", { name: "pomodoro.exe" })).not.toBeInTheDocument();

    await openStartWidget("Pomodoro");
    expect(screen.getByRole("region", { name: "pomodoro.exe" })).toBeInTheDocument();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("taskbar tab minimizes the active window and restores it", async () => {
    render(<App />);
    const tab = taskbar().getByRole("button", { name: "pomodoro.exe" });
    expect(tab).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(tab);
    // minimized windows leave the accessibility tree, so query the element directly
    expect(document.querySelector('section[aria-label="pomodoro.exe"]')).not.toBeVisible();
    expect(tab).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(tab);
    expect(screen.getByRole("region", { name: "pomodoro.exe" })).toBeVisible();
    expect(tab).toHaveAttribute("aria-pressed", "true");
  });

  it("minimizing keeps widget state (timer keeps its settings)", async () => {
    render(<App />);
    await userEvent.click(screen.getByLabelText("Increase Session"));
    await userEvent.click(screen.getByLabelText("Minimize pomodoro.exe"));
    await userEvent.click(taskbar().getByRole("button", { name: "pomodoro.exe" }));
    expect(screen.getByLabelText("Session minutes")).toHaveTextContent("26");
  });

  it("opens About from the Start menu", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "About" }));
    expect(screen.getByRole("region", { name: "about.txt" })).toBeInTheDocument();
  });

  it("Start menu entries show their icons", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    await userEvent.click(screen.getByRole("menuitem", { name: /Widgets/ }));
    for (const name of ["Widgets", "Settings", "About", "Music", "Todo List", "Pomodoro"]) {
      const icon = screen.getByRole("menuitem", { name: new RegExp(name) }).querySelector("span[aria-hidden]");
      expect(icon?.getAttribute("style")).toContain("mask");
    }
  });

  it("games live under Start > Games, not Widgets", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    await userEvent.click(screen.getByRole("menuitem", { name: /Widgets/ }));
    const widgets = within(screen.getByRole("menu", { name: "Widgets" }));
    expect(widgets.queryByRole("menuitem", { name: "Snake" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("menuitem", { name: /Games/ }));
    const games = within(screen.getByRole("menu", { name: "Games" }));
    expect(games.getAllByRole("menuitem").map((m) => m.textContent)).toEqual(["Bee Sweeper", "Pixel Paint", "Snake", "Block Drop", "Sudoku", "Double Up", "Pixel Pet"]);
    await userEvent.click(games.getByRole("menuitem", { name: "Snake" }));
    expect(screen.getByRole("region", { name: "snake.exe" })).toBeInTheDocument();
  });

  it("Escape closes the Start menu", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByRole("menu", { name: "Start" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu", { name: "Start" })).not.toBeInTheDocument();
  });

  it("enlarges windows saved smaller than the widget's current minimum", () => {
    localStorage.setItem(
      WINDOWS_KEY,
      JSON.stringify({
        windows: { music: { open: true, minimized: false, maximized: false, position: null, size: { width: 200, height: 150 } } },
        order: ["music"],
      }),
    );
    render(<App />);
    const music = screen.getByRole("region", { name: "radio.exe" });
    expect(music.style.width).toBe("260px");
    expect(music.style.maxHeight).toBe("min(180px, 100%)");
    // a cap, not a fixed height: shorter content shrinks the window
    expect(music.style.height).toBe("");
  });

  it("persists the layout across reloads", async () => {
    const { unmount } = render(<App />);
    await userEvent.click(screen.getByLabelText("Close todo_list.exe"));
    unmount();
    expect(JSON.parse(localStorage.getItem(WINDOWS_KEY)!).windows.todo.open).toBe(false);

    render(<App />);
    expect(screen.queryByRole("region", { name: "todo_list.exe" })).not.toBeInTheDocument();
  });

  describe("video wallpaper", () => {
    const surface = () => document.querySelector("[data-video-surface]")?.getAttribute("data-video-surface");

    const videoWindow = () => document.querySelector('section[aria-label="video_player.exe"]');

    it("moves the video to the wallpaper and minimizes the video window; restoring brings it back", async () => {
      render(<App />);
      expect(surface()).toBe("window");

      const toggle = screen.getByRole("button", { name: "Video as wallpaper" });
      await userEvent.click(toggle);
      expect(videoWindow()).not.toBeVisible();
      expect(surface()).toBe("wallpaper");
      // regression: an extra `relative` class collapsed the wallpaper layer to 0px tall
      const layer = document.querySelector("[data-video-surface]")!;
      expect(layer).toHaveClass("absolute", "inset-0");
      expect(layer).not.toHaveClass("relative");
      expect(toggle).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText("video is on the wallpaper")).toBeInTheDocument();

      // restore the video window from the taskbar, then switch back
      await userEvent.click(taskbar().getByRole("button", { name: "video_player.exe" }));
      await userEvent.click(toggle);
      expect(surface()).toBe("window");
      expect(videoWindow()).toBeVisible();
    });

    it("keeps the wallpaper video when the video window is closed", async () => {
      render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "Video as wallpaper" }));
      await userEvent.click(taskbar().getByRole("button", { name: "video_player.exe" }));
      await userEvent.click(screen.getByLabelText("Close video_player.exe"));
      expect(surface()).toBe("wallpaper");
    });

    it("closing the video window stops the video; the radio is independent", async () => {
      render(<App />);
      await userEvent.click(screen.getByLabelText("Close video_player.exe"));
      expect(surface()).toBeUndefined();
      expect(screen.getByRole("region", { name: "radio.exe" })).toBeInTheDocument();
      expect(screen.getByLabelText("Now playing")).toHaveTextContent("Hunter.FM Lo-Fi");
    });

    it("remembers the setting", async () => {
      const { unmount } = render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "Video as wallpaper" }));
      unmount();
      expect(localStorage.getItem(WALLPAPER_KEY)).toBe("true");

      render(<App />);
      expect(surface()).toBe("wallpaper");
    });
  });

  describe("widget settings (⚙)", () => {
    const panel = () => screen.queryByRole("region", { name: "radio.exe · settings" });
    const gear = () => screen.getByRole("button", { name: "radio.exe settings" });

    it("opens the widget's own settings in a window next to it", async () => {
      render(<App />);
      expect(panel()).not.toBeInTheDocument();
      await userEvent.click(gear());

      const radio = screen.getByRole("region", { name: "radio.exe" });
      const settings = within(panel()!);
      expect(settings.getByRole("radiogroup", { name: "Mood" })).toBeInTheDocument();
      // just this widget's settings
      expect(settings.queryByText("themes")).not.toBeInTheDocument();
      expect(settings.queryByLabelText("YouTube link")).not.toBeInTheDocument();
      // to the right of the radio, just above it in the stack
      const x = (el: HTMLElement) => Number(/translate\((-?\d+)px/.exec(el.style.transform)?.[1]);
      expect(x(panel()!)).toBe(x(radio) + parseInt(radio.style.width) + 12);
      expect(Number(panel()!.style.zIndex)).toBe(Number(radio.style.zIndex) + 1);
    });

    it("⚙ toggles it; it also has its own close button", async () => {
      render(<App />);
      await userEvent.click(gear());
      expect(gear()).toHaveAttribute("aria-pressed", "true");
      await userEvent.click(gear());
      expect(panel()).not.toBeInTheDocument();

      await userEvent.click(gear());
      await userEvent.click(screen.getByLabelText("Close radio.exe · settings"));
      expect(panel()).not.toBeInTheDocument();
      expect(screen.getByRole("region", { name: "radio.exe" })).toBeInTheDocument();
    });

    it("hides with its widget when minimized and closes with it", async () => {
      render(<App />);
      await userEvent.click(gear());
      await userEvent.click(screen.getByLabelText("Minimize radio.exe"));
      expect(document.querySelector('section[aria-label="radio.exe · settings"]')).not.toBeVisible();

      await userEvent.click(taskbar().getByRole("button", { name: "radio.exe" }));
      expect(panel()).toBeVisible();
      await userEvent.click(screen.getByLabelText("Close radio.exe"));
      expect(panel()).not.toBeInTheDocument();
      expect(taskbar().getAllByRole("button")).toHaveLength(3);
    });

    it("widgets without settings have no ⚙", () => {
      render(<App />);
      expect(screen.queryByRole("button", { name: "todo_list.exe settings" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "pomodoro.exe settings" })).not.toBeInTheDocument();
    });

    it("habits' edit button opens the habits settings", async () => {
      render(<App />);
      await openStartWidget("Habits");
      await userEvent.click(screen.getByRole("button", { name: "add habits" }));
      const settings = screen.getByRole("region", { name: "habits.exe · settings" });
      expect(within(settings).getByLabelText("Add a habit")).toBeInTheDocument();
    });
  });

  it("a maximized window stays above the other windows and the desktop pets", async () => {
    render(<App />);
    const z = (title: string) => Number(screen.getByRole("region", { name: title }).style.zIndex);
    await userEvent.click(screen.getByLabelText("Maximize todo_list.exe"));
    await userEvent.click(screen.getByRole("region", { name: "pomodoro.exe" }));
    expect(z("todo_list.exe")).toBeGreaterThan(z("pomodoro.exe"));
    expect(z("todo_list.exe")).toBeGreaterThan(900);
    expect(z("todo_list.exe")).toBeLessThan(1000);
  });
});
