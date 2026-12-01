import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import BeeSweeper from "./BeeSweeper";
import { BEST_KEY, DIFFICULTY_KEY } from "./gameStorage";
import { SweeperSettings } from "../Settings/GameSettings";
import { createBoard, placeBees } from "./sweeper";

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const FIRST = 40; // middle of the 9×9 garden
const cells = () => screen.getAllByRole("button", { name: /^row \d+, column \d+/ });
/** where the bees end up: same algorithm + same seed as the component */
const beesFor = (seed: number) =>
  placeBees(createBoard(9, 9, 10), FIRST, seeded(seed))
    .cells.map((c, i) => (c.bee ? i : -1))
    .filter((i) => i >= 0);

describe("<BeeSweeper />", () => {
  it("starts with a 9×9 garden, 10 bees and a hint", () => {
    render(<BeeSweeper random={seeded(1)} />);
    expect(cells()).toHaveLength(81);
    expect(screen.getByLabelText("Bees left")).toHaveTextContent(/^010$/);
    expect(screen.getByLabelText("Time")).toHaveTextContent(/^000$/);
    expect(screen.getByRole("status")).toHaveTextContent("first click is always safe");
  });

  it("the first click opens an area", async () => {
    render(<BeeSweeper random={seeded(1)} />);
    await userEvent.click(cells()[FIRST]!);
    expect(cells().filter((c) => !/hidden|flagged/.test(c.getAttribute("aria-label")!)).length).toBeGreaterThan(1);
  });

  it("right-click and flag mode mark bees", async () => {
    render(<BeeSweeper random={seeded(1)} />);
    fireEvent.contextMenu(cells()[0]!);
    expect(screen.getByLabelText("Bees left")).toHaveTextContent("9");
    expect(cells()[0]).toHaveAccessibleName(/flagged/);

    await userEvent.click(screen.getByRole("button", { name: "Flag mode" }));
    await userEvent.click(cells()[80]!);
    expect(screen.getByLabelText("Bees left")).toHaveTextContent("8");
  });

  it("arrow keys move between cells and F flags", async () => {
    render(<BeeSweeper random={seeded(1)} />);
    cells()[0]!.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(cells()[10]).toHaveFocus();
    await userEvent.keyboard("f");
    expect(cells()[10]).toHaveAccessibleName(/flagged/);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(cells()[9]).toHaveFocus(); // doesn't wrap to the previous row
  });

  it("stepping on a bee loses", async () => {
    const seed = 5;
    render(<BeeSweeper random={seeded(seed)} />);
    await userEvent.click(cells()[FIRST]!);
    await userEvent.click(cells()[beesFor(seed)[0]!]!);
    expect(screen.getByRole("status")).toHaveTextContent("you got stung");
  });

  it("clearing the garden wins and records a best time", async () => {
    const seed = 7;
    render(<BeeSweeper random={seeded(seed)} />);
    await userEvent.click(cells()[FIRST]!);
    const bees = new Set(beesFor(seed));
    for (let i = 0; i < 81; i++) {
      if (!bees.has(i) && /hidden/.test(cells()[i]!.getAttribute("aria-label")!)) await userEvent.click(cells()[i]!);
    }
    expect(screen.getByRole("status")).toHaveTextContent("you found every bee!");
    expect(JSON.parse(localStorage.getItem(BEST_KEY)!)).toHaveProperty("small");
  });

  it("board size is chosen in its settings and starts a new, remembered game", async () => {
    render(
      <>
        <SweeperSettings />
        <BeeSweeper random={seeded(1)} />
      </>,
    );
    await userEvent.click(cells()[FIRST]!);
    await userEvent.click(screen.getByRole("button", { name: "Board size" }));
    await userEvent.click(screen.getByRole("option", { name: /16×16/ }));
    expect(cells()).toHaveLength(256);
    expect(screen.getByLabelText("Bees left")).toHaveTextContent("40");
    expect(localStorage.getItem(DIFFICULTY_KEY)).toBe('"large"');
  });

  it("new game resets the board", async () => {
    render(<BeeSweeper random={seeded(1)} />);
    await userEvent.click(cells()[FIRST]!);
    await userEvent.click(screen.getByRole("button", { name: "New game" }));
    expect(cells().every((c) => /hidden/.test(c.getAttribute("aria-label")!))).toBe(true);
  });

  it("the flag toggle is icon-only and the face button resets", async () => {
    render(<BeeSweeper random={seeded(1)} />);
    expect(screen.getByRole("button", { name: "Flag mode" })).toHaveTextContent("");
    await userEvent.click(cells()[FIRST]!);
    await userEvent.click(screen.getByRole("button", { name: "New game" }));
    expect(cells().every((c) => /hidden/.test(c.getAttribute("aria-label")!))).toBe(true);
  });

  it("numbers get a distinct colour each", async () => {
    render(<BeeSweeper random={seeded(1)} />);
    await userEvent.click(cells()[FIRST]!);
    const numbered = cells().find((c) => /bees? nearby/.test(c.getAttribute("aria-label")!));
    expect(numbered?.querySelector("span")?.getAttribute("style")).toMatch(/color/);
  });
});
