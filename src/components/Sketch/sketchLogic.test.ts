import { describe, expect, it } from "vitest";
import { blank, decode, ellipse, encode, fill, H, line, linePoints, rect, stamp, W } from "./sketchLogic";

const at = (px: Uint8Array, x: number, y: number) => px[y * W + x];

describe("sketch drawing", () => {
  it("stamps a square brush, clipped at the edges", () => {
    const px = blank();
    stamp(px, 0, 0, 3, 5);
    expect([at(px, 0, 0), at(px, 1, 1), at(px, 2, 2)]).toEqual([5, 5, 0]);
  });

  it("draws gap-free lines", () => {
    const pts = linePoints(0, 0, 5, 2);
    expect(pts[0]).toEqual([0, 0]);
    expect(pts.at(-1)).toEqual([5, 2]);
    for (let i = 1; i < pts.length; i++) {
      expect(Math.abs(pts[i]![0] - pts[i - 1]![0])).toBeLessThanOrEqual(1);
      expect(Math.abs(pts[i]![1] - pts[i - 1]![1])).toBeLessThanOrEqual(1);
    }
    const px = blank();
    line(px, 10, 10, 20, 10, 1, 2);
    expect(at(px, 15, 10)).toBe(2);
  });

  it("fills an enclosed area only", () => {
    const px = blank();
    rect(px, 10, 10, 20, 20, 1, 1);
    fill(px, 15, 15, 3);
    expect(at(px, 15, 15)).toBe(3);
    expect(at(px, 10, 15)).toBe(1); // the border stays
    expect(at(px, 5, 5)).toBe(0); // outside stays
    fill(px, 0, 0, 4);
    expect(at(px, 255, 191)).toBe(4);
    expect(at(px, 15, 15)).toBe(3);
  });

  it("draws an ellipse outline inside its box", () => {
    const px = blank();
    ellipse(px, 50, 50, 70, 60, 1, 6);
    expect(at(px, 50, 55)).toBe(6);
    expect(at(px, 60, 50)).toBe(6);
    expect(at(px, 60, 55)).toBe(0);
  });

  it("stores a drawing compactly and reads it back", () => {
    const px = blank();
    line(px, 0, 0, W - 1, H - 1, 2, 7);
    const text = encode(px);
    expect(decode(text)).toEqual(px);
    expect(encode(blank())).toBe(`${W * H}.0`);
    expect(decode("garbage")).toEqual(blank());
    expect(decode(null)).toEqual(blank());
  });
});
