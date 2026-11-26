import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Window from "./Window";

describe("<Window />", () => {
  it("minimizes, restores and closes", async () => {
    const onClose = vi.fn();
    render(
      <Window title="demo" className="x" onClose={onClose}>
        body
      </Window>,
    );
    await userEvent.click(screen.getByLabelText("Minimize demo"));
    expect(screen.getByText("body")).not.toBeVisible();
    await userEvent.click(screen.getByLabelText("Restore demo"));
    expect(screen.getByText("body")).toBeVisible();

    await userEvent.click(screen.getByLabelText("Close demo"));
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByText("body")).not.toBeInTheDocument();
  });
});
