import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Window from "./Window";

const setup = (props: Partial<Parameters<typeof Window>[0]> = {}) => {
  const handlers = {
    onFocus: vi.fn(),
    onMinimize: vi.fn(),
    onToggleMaximize: vi.fn(),
    onClose: vi.fn(),
    onMove: vi.fn(),
    onResize: vi.fn(),
  };
  render(
    <Window
      title="demo"
      position={{ x: 0, y: 0 }}
      minSize={{ width: 100, height: 100 }}
      zIndex={1}
      minimized={false}
      maximized={false}
      floating
      {...handlers}
      {...props}
    >
      body
    </Window>,
  );
  return handlers;
};

describe("<Window />", () => {
  it("wires header buttons to handlers", async () => {
    const h = setup();
    await userEvent.click(screen.getByLabelText("Minimize demo"));
    await userEvent.click(screen.getByLabelText("Maximize demo"));
    await userEvent.click(screen.getByLabelText("Close demo"));
    expect(h.onMinimize).toHaveBeenCalledOnce();
    expect(h.onToggleMaximize).toHaveBeenCalledOnce();
    expect(h.onClose).toHaveBeenCalledOnce();
  });

  it("shows ⚙ only for windows with settings", async () => {
    const onSettings = vi.fn();
    setup({ onSettings, settingsOpen: true });
    const gear = screen.getByRole("button", { name: "demo settings" });
    expect(gear).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(gear);
    expect(onSettings).toHaveBeenCalledOnce();
  });

  it("has no ⚙, minimize or maximize without their handlers", () => {
    setup({ onMinimize: undefined, onToggleMaximize: undefined });
    expect(screen.queryByRole("button", { name: "demo settings" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Minimize demo")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Maximize demo")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Close demo")).toBeInTheDocument();
  });

  it("focuses on pointer down", async () => {
    const h = setup();
    await userEvent.click(screen.getByText("body"));
    expect(h.onFocus).toHaveBeenCalled();
  });

  it("hides content when minimized but keeps it mounted", () => {
    setup({ minimized: true });
    expect(screen.getByText("body")).not.toBeVisible();
  });

  it("labels the maximize button as restore when maximized", () => {
    setup({ maximized: true });
    expect(screen.getByLabelText("Restore demo")).toBeInTheDocument();
  });

  it("has no maximize button when stacked (mobile)", () => {
    setup({ floating: false });
    expect(screen.queryByLabelText("Maximize demo")).not.toBeInTheDocument();
  });

  it("keeps the hook classes that themes restyle (classic, moss, ...)", () => {
    setup();
    const win = screen.getByRole("region", { name: "demo" });
    expect(win).toHaveClass("win");
    expect(win.querySelector(".win-header")).not.toBeNull();
    expect(screen.getByLabelText("Close demo")).toHaveClass("win-btn");
  });

  it("double-clicking the title bar toggles maximize", async () => {
    const h = setup();
    await userEvent.dblClick(screen.getByText("demo"));
    expect(h.onToggleMaximize).toHaveBeenCalledOnce();
  });

  describe("resizing", () => {
    afterEach(() => vi.restoreAllMocks());

    const handle = (edge: string) => document.querySelector(`[data-resize="${edge}"]`)!;
    const drag = (edge: string, dx: number, dy: number) => {
      // window 300x200 at the desktop origin, desktop 1000x800
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
        return this.tagName === "SECTION"
          ? ({ left: 0, top: 0, right: 300, bottom: 200, width: 300, height: 200 } as DOMRect)
          : ({ left: 0, top: 0, right: 1000, bottom: 800, width: 1000, height: 800 } as DOMRect);
      });
      fireEvent.pointerDown(handle(edge), { clientX: 100, clientY: 100 });
      act(() => {
        window.dispatchEvent(new PointerEvent("pointermove", { clientX: 100 + dx, clientY: 100 + dy }));
      });
      act(() => {
        window.dispatchEvent(new PointerEvent("pointerup"));
      });
    };

    it("corner handle resizes both dimensions and commits once on release", () => {
      const h = setup({ size: { width: 300 } });
      drag("se", 50, 40);
      expect(h.onResize).toHaveBeenCalledExactlyOnceWith({ width: 350, height: 240 });
    });

    it("right edge keeps fit-to-content height", () => {
      const h = setup({ size: { width: 300 } });
      drag("e", 80, 999);
      expect(h.onResize).toHaveBeenCalledWith({ width: 380 });
    });

    it("never shrinks below the minimum size", () => {
      const h = setup({ size: { width: 300 } });
      drag("se", -900, -900);
      expect(h.onResize).toHaveBeenCalledWith({ width: 100, height: 100 });
    });

    it("applies a resized height as a cap so the window still fits shorter content", () => {
      setup({ size: { width: 300, height: 250 } });
      const win = screen.getByRole("region", { name: "demo" });
      expect(win.style.width).toBe("300px");
      expect(win.style.maxHeight).toBe("min(250px, 100%)");
      expect(win.style.height).toBe("");
    });

    it("has no handles when maximized or stacked", () => {
      setup({ maximized: true });
      expect(handle("se")).toBeNull();
    });
  });
});
