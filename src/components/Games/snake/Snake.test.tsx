import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Snake, { SNAKE_BEST_KEY } from "./Snake";

const board = () => screen.getByRole("application", { name: "Snake board" });
const head = () => [...board().children].findIndex((c) => c.querySelector('[data-snake="head"]'));

describe("<Snake />", () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("starts from the overlay and moves on its own", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<Snake random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    expect(board()).toHaveFocus();
    const start = head();
    act(() => vi.advanceTimersByTime(170));
    expect(head()).toBe(start + 1);
  });

  it("steers with the arrow keys and pauses with space", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<Snake random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    const start = head();
    fireEvent.keyDown(board(), { key: "ArrowUp" });
    act(() => vi.advanceTimersByTime(170));
    expect(head()).toBe(start - 16);
    fireEvent.keyDown(board(), { key: " " });
    expect(screen.getByText("paused")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(head()).toBe(start - 16);
  });

  it("crashing into the wall shows game over", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // food lands on the first free cell (top-left), never in the snake's path
    render(<Snake random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "start" }));
    for (let i = 0; i < 10; i++) act(() => vi.advanceTimersByTime(170));
    expect(screen.getByText("game over")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "play again" })).toBeInTheDocument();
  });

  it("shows the saved best score", () => {
    localStorage.setItem(SNAKE_BEST_KEY, "12");
    render(<Snake />);
    expect(screen.getByLabelText("Best score")).toHaveTextContent("best 12");
  });

  it("the on-screen pad starts and steers the game", async () => {
    render(<Snake random={() => 0} />);
    await userEvent.click(screen.getByRole("button", { name: "Up" }));
    expect(screen.queryByText("snake")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/length 3/);
  });
});
