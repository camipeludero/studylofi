import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PAINT_PROGRESS_KEY, PICTURE_KEY } from "./PixelPaint";
import PixelPaint from "./PixelPaint";
import { PATTERNS } from "./patterns";

const mug = PATTERNS.find((p) => p.id === "mug")!;
const cellsOf = (code: number) => mug.grid.flatMap((c, i) => (c === code ? [i] : []));
const cell = (i: number) => document.querySelector<HTMLElement>(`[data-cell="${i}"]`)!;
const status = () => screen.getByRole("status");

describe("<PixelPaint />", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the numbered canvas, a palette with counts and progress", () => {
    render(<PixelPaint />);
    expect(screen.getByRole("group", { name: "cozy mug canvas" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio", { name: /^colour \d+, \d+ left$/ })).toHaveLength(mug.palette.length);
    expect(cell(cellsOf(1)[0]!)).toHaveTextContent("1");
    expect(status()).toHaveTextContent(/^0% · 0\//);
  });

  it("paints matching cells and ignores other colours", async () => {
    render(<PixelPaint />);
    const one = cellsOf(1)[0]!;
    const two = cellsOf(2)[0]!;
    fireEvent.pointerDown(cell(two)); // colour 1 selected: a colour-2 cell won't take it
    vi.spyOn(document, "elementFromPoint").mockImplementation(() => cell(one));
    fireEvent.pointerDown(cell(one));
    expect(cell(one)).toHaveAccessibleName(/painted/);
    expect(cell(one).style.background).not.toBe("");
    expect(cell(two)).not.toHaveAccessibleName(/painted/);
    expect(screen.getByRole("radio", { name: new RegExp(`^colour 1, ${cellsOf(1).length - 1} left`) })).toBeInTheDocument();
  });

  it("drag paints across cells", () => {
    render(<PixelPaint />);
    const [a, b, c] = cellsOf(1);
    const point = vi.spyOn(document, "elementFromPoint");
    point.mockImplementation(() => cell(a!));
    fireEvent.pointerDown(cell(a!));
    point.mockImplementation(() => cell(b!));
    fireEvent.pointerMove(cell(b!));
    fireEvent.pointerUp(window);
    point.mockImplementation(() => cell(c!));
    fireEvent.pointerMove(cell(c!)); // released: no more painting
    expect(cell(a!)).toHaveAccessibleName(/painted/);
    expect(cell(b!)).toHaveAccessibleName(/painted/);
    expect(cell(c!)).not.toHaveAccessibleName(/painted/);
  });

  it("can be painted with the keyboard and finishes the picture", async () => {
    render(<PixelPaint />);
    for (let code = 1; code <= mug.palette.length; code++) {
      await userEvent.click(screen.getByRole("radio", { name: new RegExp(`^colour ${code},`) }));
      for (const i of cellsOf(code)) fireEvent.keyDown(cell(i), { key: "Enter" });
    }
    expect(status()).toHaveTextContent("you finished the cozy mug!");
    // paints every cell of the picture: slow when the whole suite runs in parallel
  }, 20_000);

  it("remembers progress per picture and can switch and clear", async () => {
    const one = cellsOf(1)[0]!;
    localStorage.setItem(PAINT_PROGRESS_KEY, JSON.stringify({ mug: [one] }));
    const { unmount } = render(<PixelPaint />);
    expect(cell(one)).toHaveAccessibleName(/painted/);

    await userEvent.click(screen.getByRole("radio", { name: "moon" }));
    expect(screen.getByRole("group", { name: "moon canvas" })).toBeInTheDocument();
    expect(localStorage.getItem(PICTURE_KEY)).toBe('"moon"');
    unmount();

    render(<PixelPaint />);
    await userEvent.click(screen.getByRole("radio", { name: "cozy mug" }));
    expect(cell(one)).toHaveAccessibleName(/painted/);
    await userEvent.click(screen.getByRole("button", { name: "Clear picture" }));
    expect(cell(one)).not.toHaveAccessibleName(/painted/);
  });

  it("picture thumbnails show each picture's progress", () => {
    const one = cellsOf(1)[0]!;
    localStorage.setItem(PAINT_PROGRESS_KEY, JSON.stringify({ mug: [one] }));
    render(<PixelPaint />);
    expect(screen.getAllByRole("radio", { name: /mug|moon|plant|strawberry|mushroom|cassette|cat|rain/ })).toHaveLength(PATTERNS.length);
    const rects = screen.getByRole("radio", { name: "cozy mug" }).querySelectorAll("rect");
    const coloured = [...rects].filter((r) => r.getAttribute("fill") !== "currentColor");
    expect(coloured).toHaveLength(1);
    expect(coloured[0]!.getAttribute("fill")).toBe(mug.palette[0]);
  });
});
