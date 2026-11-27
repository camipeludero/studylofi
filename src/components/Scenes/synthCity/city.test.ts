import { describe, expect, it } from "vitest";
import { building } from "./city";
import { CAM_H, CELL, W, sx, sy } from "./layout";

describe("synth city", () => {
  it("each block's building is the same every time the camera reaches it", () => {
    expect(building(3, 40)).toEqual(building(3, 40));
  });

  it("buildings stay inside their block, leaving streets", () => {
    for (let ix = -6; ix < 6; ix++)
      for (let iz = 0; iz < 40; iz++) {
        const b = building(ix, iz);
        expect(b.x0).toBeGreaterThan(ix * CELL);
        expect(b.x1).toBeLessThan((ix + 1) * CELL);
      }
  });

  it("setback tiers sit on the lower part, narrower and further back", () => {
    for (let iz = 0; iz < 300; iz++) {
      const { boxes } = building(4, iz);
      if (boxes.length < 2) continue;
      const [low, up] = boxes as [(typeof boxes)[0], (typeof boxes)[0]];
      expect(up.y0).toBe(low.y1);
      expect(up.x0).toBeGreaterThan(low.x0);
      expect(up.x1).toBeLessThan(low.x1);
      expect(up.z0).toBeGreaterThan(low.z0);
    }
  });

  it("nothing on the flight line rises to the camera", () => {
    for (let iz = 0; iz < 200; iz++) for (const ix of [-1, 0]) expect(building(ix, iz).h).toBeLessThan(CAM_H);
  });

  it("projects the camera's own height onto the horizon", () => {
    expect(sy(CAM_H, 100)).toBe(sy(CAM_H, 400));
    expect(sx(0, 50)).toBe(W / 2);
  });
});
