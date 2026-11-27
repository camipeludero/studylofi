import { describe, expect, it } from "vitest";
import { HORIZON, POLES, anchor, wirePoint } from "./layout";

describe("dusk wires geometry", () => {
  it("poles grow toward the viewer and stand on the ground", () => {
    for (let i = 1; i < POLES.length; i++) expect(POLES[i]!.base - POLES[i]!.top).toBeGreaterThan(POLES[i - 1]!.base - POLES[i - 1]!.top);
    for (const p of POLES) expect(p.base).toBeGreaterThanOrEqual(HORIZON);
  });

  it("wires start and end on their pole anchors", () => {
    for (let i = 0; i < POLES.length - 1; i++)
      for (const k of [-1, 0, 1]) {
        expect(wirePoint(i, k, 0)).toEqual(anchor(i, k));
        expect(wirePoint(i, k, 1)).toEqual(anchor(i + 1, k));
      }
  });

  it("wires sag below the straight line between poles", () => {
    const a = anchor(3, 0);
    const b = anchor(4, 0);
    expect(wirePoint(3, 0, 0.5).y).toBeGreaterThan((a.y + b.y) / 2);
  });
});
