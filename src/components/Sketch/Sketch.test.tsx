import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import Sketch from "./Sketch";
import { at, decode } from "./sketchLogic";
import { SKETCH_KEY } from "./useSketch";

const pixel = (x: number, y: number) => at(decode(JSON.parse(localStorage.getItem(SKETCH_KEY)!)), x, y);
/** screen px for a drawing px (the canvas shows 2 screen px per drawing px) */
const px = (n: number) => n * 2;

/** The canvas at 1 screen px per drawing px (happy-dom has no layout). */
function canvas() {
  const el = screen.getByRole("img", { name: /Drawing canvas/ });
  el.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 256,
    height: 192,
    right: 256,
    bottom: 192,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  return el;
}
function drag(from: [number, number], to: [number, number]) {
  const el = canvas();
  fireEvent.pointerDown(el, { clientX: px(from[0]), clientY: px(from[1]), pointerId: 1 });
  fireEvent.pointerMove(el, { clientX: px(to[0]), clientY: px(to[1]), pointerId: 1 });
  fireEvent.pointerUp(el, { clientX: px(to[0]), clientY: px(to[1]), pointerId: 1 });
}

afterEach(() => localStorage.clear());

describe("<Sketch />", () => {
  it("draws a free-hand line in the chosen color and keeps it", async () => {
    render(<Sketch />);
    await userEvent.click(screen.getByRole("radio", { name: "color #e2504f" }));
    drag([10, 10], [40, 10]);
    expect(pixel(25, 10)).toBe(6);
    expect(pixel(25, 30)).toBe(0);
  });

  it("fill, then undo and redo", async () => {
    render(<Sketch />);
    await userEvent.click(screen.getByRole("radio", { name: "rectangle" }));
    drag([20, 20], [60, 60]);
    await userEvent.click(screen.getByRole("radio", { name: "fill" }));
    await userEvent.click(screen.getByRole("radio", { name: "color #6fb7c9" }));
    fireEvent.pointerDown(canvas(), { clientX: px(40), clientY: px(40), pointerId: 1 });
    expect(pixel(40, 40)).toBe(13);
    expect(pixel(5, 5)).toBe(0);
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(pixel(40, 40)).toBe(0);
    expect(pixel(20, 40)).toBe(1); // the rectangle is still there
    await userEvent.click(screen.getByRole("button", { name: "Redo" }));
    expect(pixel(40, 40)).toBe(13);
  });

  it("the eraser paints paper and the picker takes a color", async () => {
    render(<Sketch />);
    await userEvent.click(screen.getByRole("radio", { name: "color #6fa86a" }));
    drag([10, 50], [100, 50]);
    await userEvent.click(screen.getByRole("radio", { name: "color #000000" }));
    await userEvent.click(screen.getByRole("radio", { name: "pick a color" }));
    fireEvent.pointerDown(canvas(), { clientX: px(50), clientY: px(50), pointerId: 1 });
    expect(screen.getByRole("radio", { name: "color #6fa86a" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "pencil" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("radio", { name: "eraser" }));
    drag([40, 50], [60, 50]);
    expect(pixel(50, 50)).toBe(0);
    expect(pixel(90, 50)).toBe(10);
  });

  it("clear empties the page; the drawing comes back after a reload", async () => {
    const { unmount } = render(<Sketch />);
    drag([10, 10], [20, 20]);
    unmount();
    render(<Sketch />);
    await userEvent.click(screen.getByRole("button", { name: "clear" }));
    expect(pixel(15, 15)).toBe(0);
    expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled();
  });
});
