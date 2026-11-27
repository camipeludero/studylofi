import { between, px, rng, type Ctx, type Rng } from "../pixel";
import { C, wirePoint } from "./layout";

type Spot = { seg: number; k: number; t: number };
type Bird = { spot: Spot; dir: 1 | -1; flying: boolean; x: number; y: number; waypoint: { x: number; y: number } | null; flap: number };

const SPEED = 34;

/** A free spot on one of the near wires. */
function randomSpot(r: Rng): Spot {
  const seg = r() < 0.6 ? 3 : r() < 0.6 ? 2 : 4;
  return { seg, k: [-1, 0, 1][Math.floor(r() * 3)]!, t: between(r, 0.15, seg === 4 ? 0.35 : 0.85) };
}

const spotXY = (s: Spot) => wirePoint(s.seg, s.k, s.t);

/** Birds perched on the wires that now and then take off, circle, and land somewhere else. */
export function createBirds(seed = 131) {
  const r = rng(seed);
  const birds: Bird[] = Array.from({ length: 11 }, () => {
    const spot = randomSpot(r);
    const { x, y } = spotXY(spot);
    return { spot, dir: r() < 0.5 ? 1 : -1, flying: false, x, y, waypoint: null, flap: r() * 6 };
  });

  const takeOff = (b: Bird) => {
    b.flying = true;
    b.waypoint = { x: b.x + between(r, -90, 40), y: between(r, 20, 60) };
    b.spot = randomSpot(r);
  };

  return (ctx: Ctx, t: number, dt: number) => {
    for (const b of birds) {
      if (!b.flying) {
        if (r() < dt * 0.025) {
          takeOff(b);
          // neighbours often follow
          for (const o of birds) if (!o.flying && Math.abs(o.x - b.x) < 14 && r() < 0.6) takeOff(o);
        }
        const { x, y } = spotXY(b.spot);
        const bob = Math.sin(t * 2 + b.flap) > 0.9 ? 1 : 0;
        px(ctx, x - 1, y - 2, C.ink, 2, 2);
        px(ctx, x + (b.dir > 0 ? 1 : -2), y - 3 + bob, C.ink);
        px(ctx, x + (b.dir > 0 ? -2 : 1), y - 1, C.ink);
        continue;
      }
      const target = b.waypoint ?? spotXY(b.spot);
      const [dx, dy] = [target.x - b.x, target.y - b.y];
      const d = Math.hypot(dx, dy);
      if (d < 2) {
        if (b.waypoint) b.waypoint = null;
        else b.flying = false;
        continue;
      }
      const step = Math.min(d, SPEED * dt);
      b.x += (dx / d) * step;
      b.y += (dy / d) * step;
      if (Math.abs(dx) > 1) b.dir = dx > 0 ? 1 : -1;
      const up = Math.sin(t * 14 + b.flap) > 0;
      const [x, y] = [Math.round(b.x), Math.round(b.y)];
      px(ctx, x, y, C.ink);
      px(ctx, x - 1, y + (up ? -1 : 1), C.ink);
      px(ctx, x + 1, y + (up ? -1 : 1), C.ink);
    }
  };
}
