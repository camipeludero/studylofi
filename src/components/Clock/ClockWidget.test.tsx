import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "@/App";
import { HOUR12_KEY } from "@/settings/AppearanceContext";
import { CLOCK_DATE_KEY } from "@/settings/clockDate";

vi.mock("@/components/Player/youtube", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/Player/youtube")>()),
  loadYouTubeApi: () => new Promise(() => {}),
}));

const openFromStart = async (label: string) => {
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  await userEvent.click(screen.getByRole("menuitem", { name: /Widgets/ }));
  await userEvent.click(screen.getByRole("menuitem", { name: label }));
};

describe("clock", () => {
  it("opens from Start > Widgets and shows the time", async () => {
    render(<App />);
    await openFromStart("Clock");
    expect(screen.getByRole("region", { name: "clock.exe" })).toBeInTheDocument();
    expect(screen.getByLabelText("Current time").textContent).toMatch(/\d{1,2}:\d{2}/);
    // no duplicate time in the footer
    expect(screen.getByRole("region", { name: "clock.exe" }).querySelector(".win-footer")).toBeEmptyDOMElement();
  });

  it("12h/24h setting applies to the clock widget and taskbar", async () => {
    render(<App />);
    await openFromStart("Clock");
    expect(screen.getByLabelText("Current time").textContent).toMatch(/AM|PM/);

    await userEvent.click(screen.getByRole("button", { name: "clock.exe settings" }));
    await userEvent.click(screen.getByRole("radio", { name: "24hr" }));
    expect(screen.getByLabelText("Current time").textContent).not.toMatch(/AM|PM/);
    expect(document.querySelector("footer time")!.textContent).not.toMatch(/AM|PM/);
    expect(localStorage.getItem(HOUR12_KEY)).toBe("false");
  });

  it("date format and hiding the date apply to the clock widget", async () => {
    render(<App />);
    await openFromStart("Clock");
    const clock = screen.getByRole("region", { name: "clock.exe" });
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");

    await userEvent.click(screen.getByRole("button", { name: "clock.exe settings" }));
    await userEvent.click(screen.getByRole("button", { name: "Date format" }));
    await userEvent.click(screen.getByRole("option", { name: "2026-11-26" }));
    expect(clock).toHaveTextContent(`${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`);

    await userEvent.click(screen.getByRole("checkbox", { name: "show date" }));
    expect(clock).not.toHaveTextContent(String(today.getFullYear()));
    expect(screen.queryByRole("button", { name: "Date format" })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(CLOCK_DATE_KEY)!)).toEqual({ format: "iso", show: false });
  });
});
