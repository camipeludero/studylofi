import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import BlockDrop from "./BlockDrop";

const board = () => screen.getByRole("application", { name: "Block Drop board" });
const filled = () => [...board().children].flatMap((c, i) => (c.hasAttribute("data-kind") ? [i] : []));

describe("<BlockDrop />", () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("starts, shows the next piece and falls with gravity", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<BlockDrop random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    expect(board()).toHaveFocus();
    expect(screen.getByLabelText("Next piece")).toHaveAttribute("data-next");
    const before = filled();
    expect(before).toHaveLength(4);
    act(() => vi.advanceTimersByTime(710));
    expect(filled()).toEqual(before.map((i) => i + 10));
  });

  it("arrow keys move the piece; space slams it down and scores", async () => {
    render(<BlockDrop random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    const before = filled();
    fireEvent.keyDown(board(), { key: "ArrowLeft" });
    expect(filled()).toEqual(before.map((i) => i - 1));
    fireEvent.keyDown(board(), { key: " " });
    // locked piece at the bottom plus the next piece at the top
    expect(filled()).toHaveLength(8);
    expect(Number(screen.getByLabelText("score").textContent)).toBeGreaterThan(0);
  });

  it("P pauses and the overlay resumes", async () => {
    render(<BlockDrop random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    fireEvent.keyDown(board(), { key: "p" });
    expect(screen.getByText("paused")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "resume" }));
    expect(screen.queryByText("paused")).not.toBeInTheDocument();
  });

  it("on-screen buttons control the piece without stealing focus", async () => {
    render(<BlockDrop random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    const before = filled();
    await userEvent.click(screen.getByRole("button", { name: "Move right" }));
    expect(filled()).toEqual(before.map((i) => i + 1));
    expect(screen.queryByText("paused")).not.toBeInTheDocument();
  });
});
