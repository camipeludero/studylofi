import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppearanceProvider } from "@/settings/AppearanceContext";
import CalendarSettings from "../Settings/CalendarSettings";
import Calendar from "./Calendar";
import { GOOGLE_KEY } from "./googleCalendar";

// Tuesday 2026-12-01, noon
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 1, 12));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const show = () =>
  render(
    <AppearanceProvider>
      <Calendar />
    </AppearanceProvider>,
  );
const day = (name: RegExp) => screen.getByRole("button", { name });
const connect = (expires = Date.now() + 3_600_000) => localStorage.setItem(GOOGLE_KEY, JSON.stringify({ token: "tok", expires }));
const googleReturns = (items: unknown[], status = 200) => {
  const fetchMock = vi.fn(() => Promise.resolve({ ok: status === 200, status, json: () => Promise.resolve({ items }) } as Response));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("<Calendar />", () => {
  it("shows this month with today marked and selected", () => {
    show();
    expect(screen.getByText(/december 2026/i)).toBeInTheDocument();
    expect(day(/^Tuesday, December 1$/)).toHaveAttribute("aria-current", "date");
    expect(day(/^Tuesday, December 1$/)).toHaveAttribute("aria-pressed", "true");
    expect(within(screen.getByRole("group", { name: "Days" })).getAllByRole("button")).toHaveLength(42);
  });

  it("moves between months and comes back with today", async () => {
    show();
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText(/january 2027/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText(/november 2026/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "today" }));
    expect(screen.getByText(/december 2026/i)).toBeInTheDocument();
  });

  it("without Google connected it's a plain calendar and never calls Google", async () => {
    const fetchMock = googleReturns([]);
    show();
    await userEvent.click(day(/^Friday, December 4/));
    expect(day(/^Friday, December 4/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("list", { name: "Events" })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("with Google connected, shows the day's events and marks days that have some", async () => {
    connect();
    const fetchMock = googleReturns([
      { id: "a", summary: "Standup", htmlLink: "https://calendar.google.com/e/a", start: { dateTime: "2026-12-01T09:30:00" } },
      { id: "b", summary: "Holiday", start: { date: "2026-12-04" }, end: { date: "2026-12-05" } },
    ]);
    show();
    const events = await screen.findByRole("list", { name: "Events" });
    expect(within(events).getByRole("link", { name: "Standup" })).toHaveAttribute("href", "https://calendar.google.com/e/a");
    expect(screen.getByRole("status")).toHaveTextContent("google calendar");

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("/calendars/primary/events");
    expect(url).toContain("singleEvents=true");
    expect(init.headers).toEqual({ Authorization: "Bearer tok" });

    await userEvent.click(day(/^Friday, December 4, 1 event$/));
    expect(within(screen.getByRole("list", { name: "Events" })).getByText("Holiday")).toBeInTheDocument();
    expect(screen.getByText("all day")).toBeInTheDocument();
    await userEvent.click(day(/^Saturday, December 5$/));
    expect(screen.getByText("Nothing planned")).toBeInTheDocument();
  });

  it("asks to reconnect when Google's access ran out or is refused", async () => {
    connect();
    googleReturns([], 401);
    show();
    expect(await screen.findByRole("button", { name: "reconnect google calendar" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(GOOGLE_KEY)!).expires).toBe(0);
  });

  it("an expired connection doesn't call Google", () => {
    connect(Date.now() - 1);
    const fetchMock = googleReturns([]);
    show();
    expect(screen.getByRole("button", { name: "reconnect google calendar" })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("<CalendarSettings />", () => {
  it("says so when the site has no Google client ID", () => {
    render(<CalendarSettings />);
    expect(screen.getByText(/isn't set up on this site/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /connect/ })).not.toBeInTheDocument();
  });
});
