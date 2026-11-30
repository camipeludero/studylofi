import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App, { PHONE_QUERY } from "@/App";
import { HABITS_KEY } from "@/components/Habits/habitLogic";
import { OPEN_SECTIONS_KEY } from "@/components/Settings/Settings";
import { THEME_KEY } from "@/settings/themes";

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
    for (const tile of ["weather", "quote", "clock", "radio", "focus", "habits", "time left", "pet"]) {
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

  it("an app that opens another window navigates instead (habits → settings)", async () => {
    seedHabit();
    setPhone(true);
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Open habits" }));
    await userEvent.click(screen.getByRole("button", { name: "edit" }));
    expect(screen.getByRole("region", { name: "settings.exe" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(OPEN_SECTIONS_KEY)!)).toContain("habits");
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
});
