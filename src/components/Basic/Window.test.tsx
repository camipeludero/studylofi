import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Window from "./Window";

const setup = (props: Partial<Parameters<typeof Window>[0]> = {}) => {
  const handlers = {
    onFocus: vi.fn(),
    onMinimize: vi.fn(),
    onToggleMaximize: vi.fn(),
    onClose: vi.fn(),
    onMove: vi.fn(),
  };
  render(
    <Window
      title="demo"
      position={{ x: 0, y: 0 }}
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
});
