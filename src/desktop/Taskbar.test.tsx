import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "@/App";

vi.mock("@/components/Player/youtube", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/Player/youtube")>()),
  loadYouTubeApi: () => new Promise(() => {}),
}));

const visibleWindows = () => [...document.querySelectorAll("main section")].filter((s) => !(s as HTMLElement).hidden).length;
const tabs = () => within(screen.getByRole("navigation", { name: "Open windows" })).getAllByRole("button");

describe("<Taskbar />", () => {
  it("show desktop minimizes every window, and a second click restores them", async () => {
    render(<App />);
    expect(visibleWindows()).toBe(4);
    const top = tabs().find((t) => t.getAttribute("aria-pressed") === "true")!.textContent;

    await userEvent.click(screen.getByRole("button", { name: "Show desktop" }));
    expect(visibleWindows()).toBe(0);
    expect(tabs()).toHaveLength(4); // still open, just minimized

    await userEvent.click(screen.getByRole("button", { name: "Show desktop" }));
    expect(visibleWindows()).toBe(4);
    expect(tabs().find((t) => t.getAttribute("aria-pressed") === "true")!.textContent).toBe(top);
  });

  it("only restores the windows it hid", async () => {
    render(<App />);
    await userEvent.click(screen.getByLabelText("Minimize pomodoro.exe"));
    await userEvent.click(screen.getByRole("button", { name: "Show desktop" }));
    await userEvent.click(screen.getByRole("button", { name: "Show desktop" }));
    expect(visibleWindows()).toBe(3);
    expect(document.querySelector('section[aria-label="pomodoro.exe"]')).not.toBeVisible();
  });

  it("tabs truncate instead of scrolling, with the full name on hover", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: "Open windows" });
    expect(nav).toHaveClass("overflow-hidden");
    expect(nav).not.toHaveClass("overflow-x-auto");
    for (const tab of tabs()) {
      expect(tab).toHaveClass("truncate");
      // sized to the label (auto basis), shrinking only when space runs out
      expect(tab).toHaveClass("flex-[0_1_auto]");
      expect(tab).toHaveAttribute("title", tab.textContent);
    }
  });
});
