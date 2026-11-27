import { describe, expect, it } from "vitest";
import { at, blank, decode, ellipse, encode, fill, grow, line, linePoints, MAX, rect, stamp } from "./sketchLogic";

describe("sketch drawing", () => {
  it("stamps a square brush, clipped at the edges", () => {
    const p = blank(64, 64);
    stamp(p, 0, 0, 3, 5);
    expect([at(p, 0, 0), at(p, 1, 1), at(p, 2, 2)]).toEqual([5, 5, 0]);
  });

  it("draws gap-free lines", () => {
    const pts = linePoints(0, 0, 5, 2);
    expect(pts[0]).toEqual([0, 0]);
    expect(pts.at(-1)).toEqual([5, 2]);
    for (let i = 1; i < pts.length; i++) {
      expect(Math.abs(pts[i]![0] - pts[i - 1]![0])).toBeLessThanOrEqual(1);
      expect(Math.abs(pts[i]![1] - pts[i - 1]![1])).toBeLessThanOrEqual(1);
    }
    const p = blank(64, 64);
    line(p, 10, 10, 20, 10, 1, 2);
    expect(at(p, 15, 10)).toBe(2);
  });

  it("fills an enclosed area, and only the visible part of the sheet", () => {
    const p = blank(100, 80);
    rect(p, 10, 10, 20, 20, 1, 1);
    fill(p, 15, 15, 3);
    expect([at(p, 15, 15), at(p, 10, 15), at(p, 5, 5)]).toEqual([3, 1, 0]);
    fill(p, 0, 0, 4, 50, 40);
    expect(at(p, 49, 39)).toBe(4);
    expect(at(p, 60, 50)).toBe(0); // hidden part untouched
  });

  it("draws an ellipse outline inside its box", () => {
    const p = blank(100, 100);
    ellipse(p, 50, 50, 70, 60, 1, 6);
    expect([at(p, 50, 55), at(p, 60, 50), at(p, 60, 55)]).toEqual([6, 6, 0]);
  });

  it("grows to fill a bigger window, keeping the drawing, never shrinking or passing the max", () => {
    const p = blank(10, 10);
    stamp(p, 9, 9, 1, 7);
    const big = grow(p, 30, 20);
    expect([big.w, big.h, at(big, 9, 9), at(big, 25, 15)]).toEqual([30, 20, 7, 0]);
    expect(grow(big, 5, 5)).toBe(big);
    expect(grow(big, 99999, 99999).w).toBe(MAX.w);
  });

  it("stores a drawing with its size and reads it back; old fixed-size drawings still load", () => {
    const p = blank(40, 30);
    line(p, 0, 0, 39, 29, 2, 7);
    const back = decode(encode(p));
    expect([back.w, back.h]).toEqual([40, 30]);
    expect(back.px).toEqual(p.px);
    const legacy = decode(`${256 * 192}.0`);
    expect([legacy.w, legacy.h]).toEqual([256, 192]);
    expect(decode("garbage").w).toBe(256);
    expect(decode(null).px.every((c) => c === 0)).toBe(true);
  });
});
