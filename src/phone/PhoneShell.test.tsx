import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App, { PHONE_QUERY } from "@/App";
import { HABITS_KEY } from "@/components/Habits/habitLogic";
import { MOOD_KEY } from "@/components/Radio/RadioContext";
import { THEME_KEY } from "@/settings/themes";
import { HOME_KEY } from "./homeLayout";

vi.mock("@/components/Player/youtube", () => ({ loadYouTubeApi: () => new Promise(() => {}) }));

function setPhone(phone: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: phone && query === PHONE_QUERY,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

const seedHabit = () =>
  localStorage.setItem(
    HABITS_KEY,
    JSON.stringify([{ id: "w", name: "drink water", days: [], start: "2026-01-01", order: 0, t: 1, ticks: {} }]),
  );

beforeEach(() => history.replaceState(null, ""));
afterEach(() => vi.restoreAllMocks());

describe("phone layout", () => {
  it("desktop stays the desktop on wide screens", () => {
    setPhone(false);
    render(<App />);
    expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Apps" })).not.toBeInTheDocument();
  });

  it("phones get the home screen: tiles and app icons, no taskbar", () => {
    setPhone(true);
    render(<App />);
    for (const tile of ["weather", "quote", "clock", "radio", "focus", "habits", "calendar", "images", "time left", "pet"]) {
      expect(screen.getByRole("region", { name: tile })).toBeInTheDocument();
    }
    const apps = screen.getByRole("navigation", { name: "Apps" });
    expect(within(apps).getByRole("button", { name: "Open Todo List" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start" })).not.toBeInTheDocument();
  });

  it("opens an app full screen; the back button and browser back go home", async () => {
    setPhone(true);
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Open Todo List" }));
    expect(screen.getByRole("region", { name: "todo_list.exe" })).toBeInTheDocument();
    expect(history.state).toEqual({ app: "todo" });

    await userEvent.click(screen.getByRole("button", { name: "Back to home" }));
    await waitFor(() => expect(screen.getByRole("navigation", { name: "Apps" })).toBeInTheDocument());

    await userEvent.click(screen.getByRole("button", { name: "Open clock" }));
    expect(screen.getByRole("region", { name: "clock.exe" })).toBeInTheDocument();
    history.back();
    await waitFor(() => expect(screen.queryByRole("region", { name: "clock.exe" })).not.toBeInTheDocument());
  });

  it("ticks a habit from home into the same saved habits as desktop", async () => {
    seedHabit();
    setPhone(true);
    render(<App />);
    const tile = screen.getByRole("region", { name: "habits" });
    await userEvent.click(within(tile).getByRole("checkbox", { name: "drink water" }));
    const [habit] = JSON.parse(localStorage.getItem(HABITS_KEY)!) as { ticks: Record<string, { done: boolean }> }[];
    expect(Object.values(habit!.ticks)).toEqual([expect.objectContaining({ done: true })]);
  });

  it("the focus tile and pomodoro.exe share one timer", async () => {
    setPhone(true);
    render(<App />);
    const tile = screen.getByRole("region", { name: "focus" });
    await userEvent.click(within(tile).getByRole("button", { name: "Start timer" }));
    await userEvent.click(within(tile).getByRole("button", { name: "Open focus" }));
    expect(within(screen.getByRole("region", { name: "pomodoro.exe" })).getByLabelText("Pause timer")).toBeInTheDocument();
  });

  it("apps keep their own settings behind ⚙; habits' edit opens them", async () => {
    seedHabit();
    setPhone(true);
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Open habits" }));
    await userEvent.click(screen.getByRole("button", { name: "edit" }));
    const app = screen.getByRole("region", { name: "habits.exe" });
    expect(within(app).getByLabelText("Add a habit")).toBeInTheDocument();
    await userEvent.click(within(app).getByRole("button", { name: "done" }));
    expect(within(app).getByText("drink water")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Back to home" }));
    await userEvent.click(await screen.findByRole("button", { name: "Open clock" }));
    await userEvent.click(screen.getByRole("button", { name: "clock.exe settings" }));
    expect(screen.getByRole("region", { name: "clock.exe" })).toHaveTextContent(/24/);
  });

  it("the phone's Settings app keeps only what isn't in an app (themes, fonts…)", async () => {
    setPhone(true);
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Open Settings" }));
    const settings = screen.getByRole("region", { name: "settings.exe" });
    expect(within(settings).getByText("themes", { selector: "summary" })).toBeInTheDocument();
    expect(within(settings).getByText("fonts", { selector: "summary" })).toBeInTheDocument();
    for (const moved of ["music", "clock", "habits", "weather", "games", "video"]) {
      expect(within(settings).queryByText(moved, { selector: "summary" })).not.toBeInTheDocument();
    }
  });

  it("other window openers navigate on phones", async () => {
    setPhone(true);
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Open Settings" }));
    expect(history.state).toEqual({ app: "settings" });
  });

  it("the games folder lists the games and opens one", async () => {
    setPhone(true);
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Open Games" }));
    await userEvent.click(within(screen.getByRole("navigation", { name: "Games" })).getByRole("button", { name: "Open Snake" }));
    expect(screen.getByRole("region", { name: "snake.exe" })).toBeInTheDocument();
  });

  it("uses the saved theme, like desktop", () => {
    localStorage.setItem(THEME_KEY, JSON.stringify("midnight"));
    setPhone(true);
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe("midnight");
  });

  describe("editing home", () => {
    const order = () => within(screen.getByRole("group", { name: "Widgets" })).getAllByRole("region").map((r) => r.getAttribute("aria-label"));

    it("hides a widget and adds it back; the layout is saved", async () => {
      setPhone(true);
      render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "edit widgets" }));
      await userEvent.click(screen.getByRole("button", { name: "Hide quote" }));
      expect(order()).not.toContain("quote");
      expect(JSON.parse(localStorage.getItem(HOME_KEY)!).tiles).not.toContain("quote");

      await userEvent.click(within(screen.getByRole("region", { name: "Hidden widgets" })).getByRole("button", { name: "+ quote" }));
      expect(order().at(-1)).toBe("quote");
      await userEvent.click(screen.getByRole("button", { name: "done" }));
      expect(screen.queryByRole("button", { name: "Hide clock" })).not.toBeInTheDocument();
    });

    it("moves a widget with the arrow keys", async () => {
      setPhone(true);
      render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "edit widgets" }));
      screen.getByRole("button", { name: "Move quote (drag, or arrow keys)" }).focus();
      await userEvent.keyboard("{ArrowLeft}");
      expect(order().slice(0, 2)).toEqual(["quote", "weather"]);
    });

    it("drags a widget onto another to move it", async () => {
      setPhone(true);
      render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "edit widgets" }));
      const pet = screen.getByRole("button", { name: "Move pet (drag, or arrow keys)" });
      const clockTile = screen.getByRole("region", { name: "clock" });
      document.elementFromPoint = () => clockTile;
      fireEvent.pointerDown(pet, { pointerId: 1 });
      fireEvent.pointerMove(pet, { pointerId: 1, clientX: 10, clientY: 10 });
      fireEvent.pointerUp(pet, { pointerId: 1 });
      expect(order().indexOf("pet")).toBe(2);
    });

    it("resizes a widget through the sizes it supports; saved with the layout", async () => {
      setPhone(true);
      render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "edit widgets" }));
      await userEvent.click(screen.getByRole("button", { name: "Resize radio (now wide)" }));
      const radio = screen.getByRole("region", { name: "radio" });
      expect(within(radio).queryByRole("combobox", { name: "Mood" })).not.toBeInTheDocument();
      expect(within(radio).getByRole("button", { name: "Play" })).toBeInTheDocument();
      expect(JSON.parse(localStorage.getItem(HOME_KEY)!).sizes).toEqual({ radio: "small" });

      await userEvent.click(screen.getByRole("button", { name: "Resize images (now small)" }));
      expect(screen.getByRole("button", { name: "Resize images (now wide)" })).toBeInTheDocument();
    });

    it("tiles don't open apps while editing", async () => {
      setPhone(true);
      render(<App />);
      await userEvent.click(screen.getByRole("button", { name: "edit widgets" }));
      await userEvent.click(screen.getByRole("button", { name: "Move clock (drag, or arrow keys)" }));
      expect(screen.queryByRole("region", { name: "clock.exe" })).not.toBeInTheDocument();
    });
  });

  it("the radio tile is a little CD player: pick a mood and station from home", async () => {
    setPhone(true);
    render(<App />);
    const radio = screen.getByRole("region", { name: "radio" });
    expect(within(radio).getByText("music.exe")).toBeInTheDocument();
    await userEvent.selectOptions(within(radio).getByRole("combobox", { name: "Mood" }), "jazz");
    expect(JSON.parse(localStorage.getItem(MOOD_KEY)!)).toBe("jazz");
    expect(within(radio).getByRole("button", { name: "Pause" })).toBeDisabled();
  });

  it("the calendar tile shows today and its Google Calendar events, and opens the calendar", async () => {
    setPhone(true);
    localStorage.setItem("studylofi.calendar.google", JSON.stringify({ token: "tok", expires: Date.now() + 3_600_000 }));
    const now = new Date();
    const at = (h: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate(), h).toISOString();
    const items = [
      { id: "a", summary: "Standup", start: { dateTime: at(9) } },
      { id: "b", summary: "Lunch", start: { dateTime: at(13) } },
    ];
    vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(url.includes("googleapis.com/calendar") ? { items } : {}) } as Response)));
    try {
      render(<App />);
      const tile = screen.getByRole("region", { name: "calendar" });
      expect(within(tile).getByText(String(now.getDate()))).toBeInTheDocument();
      // small tile: the first event, and how many more
      expect(await within(tile).findByText("Standup")).toBeInTheDocument();
      expect(within(tile).getByText("+1 more")).toBeInTheDocument();
      await userEvent.click(within(tile).getByRole("button", { name: "Open calendar" }));
      expect(screen.getByRole("region", { name: "calendar.exe" })).toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("the images tile shows the poster", () => {
    setPhone(true);
    render(<App />);
    expect(within(screen.getByRole("region", { name: "images" })).getByRole("img", { name: "It is all a part of the process" })).toBeInTheDocument();
  });
});
