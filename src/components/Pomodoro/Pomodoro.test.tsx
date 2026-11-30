import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Pomodoro from "./Pomodoro";
import { PomodoroProvider, usePomodoro } from "./PomodoroContext";
import { EMPTY_WALLET, WALLET_KEY } from "@/components/Games/pet/wallet";
import { LENGTHS_KEY } from "./usePomodoro";

describe("<Pomodoro />", () => {
  it("shows lengths in minutes", () => {
    render(<Pomodoro />, { wrapper: PomodoroProvider });
    expect(screen.getByLabelText("Session minutes")).toHaveTextContent("25");
    expect(screen.getByLabelText("Break minutes")).toHaveTextContent("5");
    expect(screen.getByRole("timer")).toHaveTextContent("25:00");
  });

  it("adjusting session length updates the paused clock", async () => {
    render(<Pomodoro />, { wrapper: PomodoroProvider });
    await userEvent.click(screen.getByLabelText("Increase Session"));
    expect(screen.getByLabelText("Session minutes")).toHaveTextContent("26");
    expect(screen.getByRole("timer")).toHaveTextContent("26:00");
  });

  it("toggles start/pause label", async () => {
    render(<Pomodoro />, { wrapper: PomodoroProvider });
    await userEvent.click(screen.getByLabelText("Start timer"));
    expect(screen.getByLabelText("Pause timer")).toBeInTheDocument();
  });
});

describe("<Pomodoro /> upgrades", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.title = "studylofi";
  });

  it("remembers session/break lengths and reset keeps them", async () => {
    const { unmount } = render(<Pomodoro />, { wrapper: PomodoroProvider });
    await userEvent.click(screen.getByLabelText("Increase Session"));
    await userEvent.click(screen.getByLabelText("Increase Break"));
    expect(JSON.parse(localStorage.getItem(LENGTHS_KEY)!)).toEqual({ session: 26, break: 6 });
    unmount();

    render(<Pomodoro />, { wrapper: PomodoroProvider });
    expect(screen.getByLabelText("Session minutes")).toHaveTextContent("26");
    await userEvent.click(screen.getByLabelText("Reset"));
    expect(screen.getByLabelText("Session minutes")).toHaveTextContent("26");
    expect(screen.getByRole("timer")).toHaveTextContent("26:00");
  });

  it("shows the remaining time in the tab title while running", async () => {
    render(<Pomodoro />, { wrapper: PomodoroProvider });
    await userEvent.click(screen.getByLabelText("Start timer"));
    expect(document.title).toBe("25:00 · session · studylofi");
    await userEvent.click(screen.getByLabelText("Pause timer"));
    expect(document.title).toBe("studylofi");
  });

  it("Space starts and pauses, but not while typing", async () => {
    render(
      <>
        <input aria-label="elsewhere" />
        <Pomodoro />
      </>,
      { wrapper: PomodoroProvider },
    );
    await userEvent.keyboard(" ");
    expect(screen.getByLabelText("Pause timer")).toBeInTheDocument();
    await userEvent.keyboard(" ");
    expect(screen.getByLabelText("Start timer")).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText("elsewhere"));
    await userEvent.keyboard(" ");
    expect(screen.getByLabelText("Start timer")).toBeInTheDocument();
  });

  it("asks for notification permission on first start and notifies when a phase ends", () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    const shown: { title: string; body?: string }[] = [];
    const requestPermission = vi.fn(() => Promise.resolve("granted" as NotificationPermission));
    class FakeNotification {
      static permission: NotificationPermission = "default";
      static requestPermission = requestPermission;
      constructor(title: string, options?: NotificationOptions) {
        shown.push({ title, body: options?.body });
      }
    }
    vi.stubGlobal("Notification", FakeNotification);
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();

    render(<Pomodoro />, { wrapper: PomodoroProvider });
    act(() => screen.getByLabelText("Start timer").click());
    expect(requestPermission).toHaveBeenCalledOnce();

    FakeNotification.permission = "granted";
    act(() => {
      vi.advanceTimersByTime(25 * 60_000 + 500);
    });
    expect(shown).toEqual([{ title: "Break time", body: "5 min break. Stretch and drink some water." }]);
  });

  it("a finished focus session pays the pet 10 coins", () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    render(<Pomodoro />, { wrapper: PomodoroProvider });
    act(() => screen.getByLabelText("Start timer").click());
    act(() => {
      vi.advanceTimersByTime(25 * 60_000 + 500);
    });
    expect(JSON.parse(localStorage.getItem(WALLET_KEY)!).coins).toBe(EMPTY_WALLET.coins + 10);
    vi.useRealTimers();
  });
});

describe("PomodoroProvider", () => {
  function Peek() {
    const { timeLeft, isRunning } = usePomodoro();
    return <output aria-label="peek">{`${isRunning ? "running" : "paused"} ${timeLeft}`}</output>;
  }

  it("every consumer shares one timer, and it keeps running without the window", async () => {
    const { rerender } = render(
      <PomodoroProvider>
        <Pomodoro />
        <Peek />
      </PomodoroProvider>,
    );
    await userEvent.click(screen.getByLabelText("Start timer"));
    expect(screen.getByLabelText("peek")).toHaveTextContent(/^running/);

    rerender(
      <PomodoroProvider>
        <Peek />
      </PomodoroProvider>,
    );
    expect(screen.getByLabelText("peek")).toHaveTextContent(/^running/);
  });

  it("usePomodoro needs the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Peek />)).toThrow("usePomodoro must be used inside PomodoroProvider");
  });
});
