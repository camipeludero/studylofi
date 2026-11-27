import { describe, expect, it } from "vitest";
import { startRoam, stepRoam, type Floor, type Roam } from "./roam";

const floor = (over: Partial<Floor> = {}): Floor => ({ width: 1000, petW: 60, asleep: false, ball: false, ...over });
const run = (r: Roam, f: Floor, ms: number, random = () => 0.5) => {
  for (let t = 0; t < ms; t += 100) r = stepRoam(r, f, 100, random);
  return r;
};

describe("desktop roaming", () => {
  it("idles, then walks somewhere and faces that way", () => {
    let r = startRoam(1000);
    r = run(r, floor(), 1600, () => 0.5); // idle runs out; 0.5 → a walk
    expect(r.action).toBe("walk");
    const target = r.target;
    r = run(r, floor(), 30_000, () => 0.5);
    expect(Math.abs(r.x - target)).toBeLessThan(3);
  });

  it("stays on the floor", () => {
    const r = stepRoam({ ...startRoam(1000), x: 5000 }, floor(), 100);
    expect(r.x).toBe(940);
  });

  it("walks home to sleep when there is a house; naps in place otherwise", () => {
    const home = run(startRoam(1000), floor({ asleep: true, house: 100 }), 20_000);
    expect(home.action).toBe("home");
    expect(home.x).toBeCloseTo(100, 0);
    expect(stepRoam(startRoam(1000), floor({ asleep: true }), 100).action).toBe("nap");
  });

  it("wakes up from home into idling", () => {
    const r = stepRoam({ ...startRoam(1000), action: "home" }, floor(), 100);
    expect(r.action).toBe("idle");
  });

  it("a new meal sends it to the bowl to eat, once", () => {
    let r = run(startRoam(1000), floor({ bowl: 200, fedAt: 1 }), 20_000);
    expect(r.ate).toBe(1);
    r = run(r, floor({ bowl: 200, fedAt: 1 }), 3000);
    expect(r.ate).toBe(1);
  });

  it("chasing the ball kicks it along", () => {
    const r0 = { ...startRoam(1000), wait: 0 };
    const chasing = stepRoam(r0, floor({ ball: true }), 100, () => 0.1);
    expect(chasing.action).toBe("chase");
    const after = run(chasing, floor({ ball: true }), 20_000, () => 0.9);
    expect(after.ballX).not.toBe(r0.ballX);
  });

  it("goes to sit on the cushion", () => {
    const sitting = run({ ...startRoam(1000), wait: 0 }, floor({ cushion: 600 }), 8000, () => 0.3);
    expect(sitting.action).toBe("sit");
  });
});
