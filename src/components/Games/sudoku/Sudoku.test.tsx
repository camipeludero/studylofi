import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { SudokuSettings } from "../../Settings/GameSettings";
import Sudoku from "./Sudoku";
import { SUDOKU_BEST_KEY, SUDOKU_GAME_KEY, type SudokuGame } from "./sudokuGame";

function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
const saved = () => JSON.parse(localStorage.getItem(SUDOKU_GAME_KEY)!) as SudokuGame;
const board = () => screen.getByRole("application", { name: "Sudoku board" });
const cells = () => screen.getAllByRole("button", { name: /^row \d column \d/ });

afterEach(() => localStorage.clear());

describe("<Sudoku />", () => {
  it("click a cell, type a number with the pad or the keyboard", async () => {
    render(<Sudoku random={seeded(5)} />);
    const g = saved();
    const i = g.puzzle.findIndex((n) => n === 0);
    await userEvent.click(cells()[i]!);
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    expect(saved().values[i]).toBe(4);
    fireEvent.keyDown(board(), { key: "7" });
    expect(saved().values[i]).toBe(7);
    fireEvent.keyDown(board(), { key: "Backspace" });
    expect(saved().values[i]).toBe(0);
  });

  it("pencil mode adds small notes instead of answers", async () => {
    render(<Sudoku random={seeded(5)} />);
    const i = saved().puzzle.findIndex((n) => n === 0);
    await userEvent.click(cells()[i]!);
    await userEvent.click(screen.getByRole("button", { name: "pencil off" }));
    await userEvent.click(screen.getByRole("button", { name: "2" }));
    expect(saved().values[i]).toBe(0);
    expect(saved().marks[i]).toBe(0b10);
  });

  it("marks clashing numbers", async () => {
    render(<Sudoku random={seeded(5)} />);
    const g = saved();
    // put a row's given number into an empty cell of the same row
    const i = g.puzzle.findIndex(
      (n, j) => n === 0 && g.puzzle.slice(Math.floor(j / 9) * 9, Math.floor(j / 9) * 9 + 9).some(Boolean),
    );
    const row = Math.floor(i / 9);
    const given = g.puzzle.slice(row * 9, row * 9 + 9).find(Boolean)!;
    await userEvent.click(cells()[i]!);
    fireEvent.keyDown(board(), { key: String(given) });
    expect(cells()[i]).toHaveAccessibleName(/clashes/);
  });

  it("finishing the puzzle shows the time and saves the best", () => {
    render(<Sudoku random={seeded(5)} />);
    const g = saved();
    g.puzzle.forEach((n, i) => {
      if (n) return;
      fireEvent.click(cells()[i]!);
      fireEvent.keyDown(board(), { key: String(g.solution[i]) });
    });
    expect(screen.getByText("solved!")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(SUDOKU_BEST_KEY)!).easy).toBeGreaterThanOrEqual(0);
  });

  it("changing the level in its settings starts a new puzzle at that level", async () => {
    render(
      <>
        <SudokuSettings />
        <Sudoku random={seeded(5)} />
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Sudoku level" }));
    await userEvent.click(screen.getByRole("option", { name: "hard" }));
    expect(screen.getByLabelText("Time")).toHaveTextContent("hard");
  });
});
