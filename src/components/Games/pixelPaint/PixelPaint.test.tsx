import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PAINT_PROGRESS_KEY, PICTURE_KEY } from "./PixelPaint";
import PixelPaint from "./PixelPaint";
import { PATTERNS } from "./patterns";

const [first, second] = PATTERNS as [(typeof PATTERNS)[number], (typeof PATTERNS)[number]];
const cellsOf = (code: number) => first.grid.flatMap((c, i) => (c === code ? [i] : []));
const cell = (i: number) => document.querySelector<HTMLElement>(`[data-cell="${i}"]`)!;
const status = () => screen.getByRole("status");

describe("<PixelPaint />", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the numbered canvas, a palette with counts and progress", () => {
    render(<PixelPaint />);
    expect(screen.getByRole("group", { name: `${first.label} canvas` })).toBeInTheDocument();
    expect(screen.getAllByRole("radio", { name: /^colour \d+, \d+ left$/ })).toHaveLength(first.palette.length);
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
    // everything painted but the last cell
    const last = first.grid.length - 1;
    localStorage.setItem(PAINT_PROGRESS_KEY, JSON.stringify({ [first.id]: first.grid.map((_, i) => i).slice(0, last) }));
    render(<PixelPaint />);
    await userEvent.click(screen.getByRole("radio", { name: new RegExp(`^colour ${first.grid[last]},`) }));
    fireEvent.keyDown(cell(last), { key: "Enter" });
    expect(status()).toHaveTextContent(`you finished the ${first.label}!`);
  });

  it("remembers progress per picture and can switch and clear", async () => {
    const one = cellsOf(1)[0]!;
    localStorage.setItem(PAINT_PROGRESS_KEY, JSON.stringify({ [first.id]: [one] }));
    const { unmount } = render(<PixelPaint />);
    expect(cell(one)).toHaveAccessibleName(/painted/);

    await userEvent.click(screen.getByRole("radio", { name: second.label }));
    expect(screen.getByRole("group", { name: `${second.label} canvas` })).toBeInTheDocument();
    expect(localStorage.getItem(PICTURE_KEY)).toBe(JSON.stringify(second.id));
    unmount();

    render(<PixelPaint />);
    await userEvent.click(screen.getByRole("radio", { name: first.label }));
    expect(cell(one)).toHaveAccessibleName(/painted/);
    await userEvent.click(screen.getByRole("button", { name: "Clear picture" }));
    expect(cell(one)).not.toHaveAccessibleName(/painted/);
  });

  it("picture thumbnails show each picture's progress", () => {
    const one = cellsOf(1)[0]!;
    localStorage.setItem(PAINT_PROGRESS_KEY, JSON.stringify({ [first.id]: [one] }));
    render(<PixelPaint />);
    expect(within(screen.getByRole("radiogroup", { name: "Picture" })).getAllByRole("radio")).toHaveLength(PATTERNS.length);
    // painted cells in full colour, the rest faded
    const rects = screen.getByRole("radio", { name: first.label }).querySelectorAll("rect");
    const painted = [...rects].filter((r) => r.getAttribute("fill-opacity") === "1");
    expect(painted).toHaveLength(1);
    expect(painted[0]!.getAttribute("fill")).toBe(first.palette[0]);
  });
});
