import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import DoubleUp, { DOUBLE_BEST_KEY, DOUBLE_GAME_KEY } from "./DoubleUp";

const board = () => screen.getByRole("application", { name: "Double Up board" });
const values = () => JSON.parse(localStorage.getItem(DOUBLE_GAME_KEY)!).board as number[];
const seed = (b: number[], score = 0) => localStorage.setItem(DOUBLE_GAME_KEY, JSON.stringify({ board: b, score }));

afterEach(() => localStorage.clear());

describe("<DoubleUp />", () => {
  it("arrow keys slide and merge, scoring the new tile", () => {
    seed([2, 2, ...Array(14).fill(0)]);
    render(<DoubleUp random={() => 0.5} />);
    fireEvent.keyDown(board(), { key: "ArrowLeft" });
    expect(values()[0]).toBe(4);
    expect(screen.getByLabelText("Score")).toHaveTextContent("4");
    expect(JSON.parse(localStorage.getItem(DOUBLE_BEST_KEY)!)).toBe(4);
  });

  it("swiping on the board moves too", () => {
    seed([0, 0, 0, 2, ...Array(12).fill(0)]);
    render(<DoubleUp random={() => 0.99} />);
    fireEvent.pointerDown(board(), { clientX: 200, clientY: 100 });
    fireEvent.pointerUp(board(), { clientX: 100, clientY: 105 });
    expect(values()[0]).toBe(2);
  });

  it("the on-screen pad works for touch", async () => {
    seed([2, ...Array(15).fill(0)]);
    render(<DoubleUp random={() => 0.99} />);
    await userEvent.click(screen.getByRole("button", { name: "Down" }));
    expect(values()[12]).toBe(2);
  });

  it("says when there are no more moves, and starts over", async () => {
    // one move left: sliding left merges the last two 8s... then the board is stuck
    seed([2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 8, 8]);
    render(<DoubleUp random={() => 0} />);
    fireEvent.keyDown(board(), { key: "ArrowLeft" });
    expect(screen.getByText("no more moves")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "play again" }));
    expect(values().filter(Boolean)).toHaveLength(2);
  });
});
