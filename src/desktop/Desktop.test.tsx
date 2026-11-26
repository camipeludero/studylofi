import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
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

  it("opens music, todo and pomodoro by default with taskbar tabs", () => {
    render(<App />);
    expect(screen.getByRole("region", { name: "lofi_hiphop_radio.mp4" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "todo_list.exe" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "pomodoro.exe" })).toBeInTheDocument();
    expect(taskbar().getAllByRole("button")).toHaveLength(3);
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

  it("Escape closes the Start menu", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByRole("menu", { name: "Start" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu", { name: "Start" })).not.toBeInTheDocument();
  });

  it("persists the layout across reloads", async () => {
    const { unmount } = render(<App />);
    await userEvent.click(screen.getByLabelText("Close todo_list.exe"));
    unmount();
    expect(JSON.parse(localStorage.getItem(WINDOWS_KEY)!).windows.todo.open).toBe(false);

    render(<App />);
    expect(screen.queryByRole("region", { name: "todo_list.exe" })).not.toBeInTheDocument();
  });
});
