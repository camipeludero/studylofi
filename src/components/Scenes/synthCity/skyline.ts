import { between, hash, px, rng, type Ctx } from "../pixel";
import { H, HORIZON, SPEED, SUN_C, TOWER, W, sx, sy } from "./layout";

/** The skyline lives between these depths and drifts closer at a fraction of the flight speed. */
const NEAR_Z = 620;
const DEPTH = 900;
const DRIFT = 0.2;

type Tower = { x: number; z: number; w: number; h: number; spire: boolean; seed: number };

const TOWERS: Tower[] = (() => {
  const r = rng(821);
  return Array.from({ length: 40 }, (_, i) => ({
    x: between(r, -900, 900),
    z: between(r, 0, DEPTH),
    w: between(r, 22, 46),
    // tallest toward the middle, so the downtown stands in front of the sun
    h: between(r, 150, 320) * (1.1 - Math.abs(between(r, -1, 1)) * 0.35),
    spire: r() < 0.2,
    seed: i,
  }));
})();

/** One tower: lit side toward the centre, a dark front, a rim along the top, floor stripes. */
function drawTower(ctx: Ctx, t: Tower, dz: number) {
  // sink gently into the city as it drifts out of range at the near end
  const h = t.h * Math.min(1, (dz - NEAR_Z) / 120 + 0.35);
  const x0 = sx(t.x, dz);
  const x1 = sx(t.x + t.w, dz);
  if (x1 < 0 || x0 >= W) return;
  const top = sy(h, dz);
  const bot = HORIZON + 6;
  const side = Math.max(1, Math.round((x1 - x0) * 0.3));
  // towers standing in front of the sun are backlit: dark violet silhouettes with a hot rim
  const backlit = Math.abs((x0 + x1) / 2 - SUN_C.x) < SUN_C.r - 4;
  const [front, sideC, rim] = backlit ? [TOWER.sunFront, TOWER.sunSide, TOWER.sunRim] : [TOWER.front, TOWER.side, TOWER.rim];
  // the face toward the vanishing point is the lit side
  const lx = t.x + t.w / 2 < 0 ? x1 : x0 - side;
  px(ctx, lx, top + 1, sideC, side, bot - top);
  px(ctx, x0, top, front, x1 - x0, bot - top);
  px(ctx, x0, top, rim, x1 - x0, 1);
  if (t.spire) px(ctx, Math.round((x0 + x1) / 2), top - Math.round((x1 - x0) * 0.9), front, 1, Math.round((x1 - x0) * 0.9));
  for (let y = top + 3; y < bot; y += 3) {
    const v = hash(t.seed * 7, y);
    // backlit towers: faint floor stripes; the rest: scattered window dots
    if (backlit) {
      if (v < 0.3) px(ctx, x0 + 1, y, TOWER.sunStripe, Math.max(1, x1 - x0 - 2), 1);
      continue;
    }
    for (let x = x0 + 1; x < x1 - 1; x += 2) if (hash(x * 3 + t.seed, y) < 0.3) px(ctx, x, y, v < 0.3 ? TOWER.stripeHi : TOWER.dot);
  }
}

/** The far skyline, drawn back to front. */
export function drawSkyline(ctx: Ctx, time: number) {
  const camZ = time * SPEED * DRIFT;
  const list = TOWERS.map((t) => ({ t, dz: NEAR_Z + ((((t.z - camZ) % DEPTH) + DEPTH) % DEPTH) })).sort((a, b) => b.dz - a.dz);
  for (const { t, dz } of list) if (sy(0, dz) < H) drawTower(ctx, t, dz);
}
