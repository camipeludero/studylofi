import { describe, expect, it } from "vitest";
import { clickToy, startWorld, stepWorld, type Event, type Floor, type World } from "./roam";

const pet = (over: Partial<Floor["pets"][number]> = {}) => ({ id: "a", asleep: false, full: 80, w: 60, ...over });
const floor = (over: Partial<Floor> = {}): Floor => ({ width: 1000, pets: [pet()], ball: false, ...over });
/** run the world for `ms`, collecting events */
function run(world: World, f: Floor, ms: number, random = () => 0.5) {
  const events: Event[] = [];
  for (let t = 0; t < ms; t += 100) {
    const res = stepWorld(world, f, 100, random);
    world = res.world;
    events.push(...res.events);
  }
  return { world, events };
}

describe("desktop life", () => {
  it("each pet idles, then walks somewhere and stays on the floor", () => {
    const { world } = run(startWorld(1000), floor({ pets: [pet(), pet({ id: "b" })] }), 1600);
    expect(Object.keys(world.pets)).toEqual(["a", "b"]);
    expect(world.pets.a!.action).toBe("walk");
    const far = stepWorld({ ...world, pets: { a: { ...world.pets.a!, x: 5000 } } }, floor(), 100).world;
    expect(far.pets.a!.x).toBeLessThanOrEqual(940);
  });

  it("walks home to sleep when there is a house; naps in place otherwise", () => {
    const f = floor({ pets: [pet({ asleep: true })], house: { x: 100, w: 120 } });
    const { world } = run(startWorld(1000), f, 20_000);
    expect(world.pets.a!.action).toBe("home");
    expect(world.pets.a!.x).toBeCloseTo(130, 0);
    expect(run(startWorld(1000), floor({ pets: [pet({ asleep: true })] }), 200).world.pets.a!.action).toBe("nap");
  });

  it("filling the bowl sends the hungriest pet to eat, then empties it", () => {
    const f = floor({ pets: [pet({ id: "full", full: 90 }), pet({ id: "hungry", full: 20 })], bowl: { x: 200, w: 50 } });
    let world = run(startWorld(1000), f, 200).world;
    world = clickToy(world, f, "bowl");
    expect(world.bowlFull).toBe(true);
    expect(world.pets.hungry!.goal).toBe("bowl");
    const res = run(world, f, 20_000);
    expect(res.events).toEqual([{ id: "hungry", kind: "ate" }]);
    expect(res.world.bowlFull).toBe(false);
  });

  it("kicking the ball rolls it and the nearest pet chases it to play", () => {
    const f = floor({ ball: true });
    let world = run(startWorld(1000), f, 200).world;
    const before = world.ball.x;
    world = clickToy(world, f, "ball", () => 0.5);
    expect(world.ball.vx).not.toBe(0);
    const res = run(world, f, 20_000, () => 0.9);
    expect(res.world.ball.x).not.toBe(before);
    expect(res.events).toContainEqual({ id: "a", kind: "played" });
  });

  it("calling a pet to the cushion ends in a rest", () => {
    const f = floor({ cushion: { x: 600, w: 70 } });
    let world = run(startWorld(1000), f, 200).world;
    world = clickToy(world, f, "cushion");
    const res = run(world, f, 30_000, () => 0.9);
    expect(res.events).toContainEqual({ id: "a", kind: "rested" });
  });

  it("sleeping pets ignore toys", () => {
    const f = floor({ pets: [pet({ asleep: true })], bowl: { x: 200, w: 50 } });
    const world = clickToy(run(startWorld(1000), f, 200).world, f, "bowl");
    expect(world.pets.a!.goal).toBeUndefined();
  });

  it("a meal from the window walks the pet to its bowl once", () => {
    const f = floor({ pets: [pet({ fedAt: 5 })], bowl: { x: 200, w: 50 } });
    let world = startWorld(1000);
    world = { ...world, pets: { a: { x: 800, dir: 1, action: "idle", target: 0, wait: 0, ate: 1 } } };
    const res = run(world, f, 20_000);
    expect(res.world.pets.a!.ate).toBe(5);
    expect(res.events).toEqual([]);
  });
});
