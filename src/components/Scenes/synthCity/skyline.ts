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
    w: between(r, 24, 50),
    // tallest toward the middle, so the downtown stands in front of the sun
    h: between(r, 150, 320) * (1.1 - Math.abs(between(r, -1, 1)) * 0.35),
    spire: r() < 0.2,
    seed: i,
  }));
})();

/** Setback tiers [width fraction, height fraction]: a tower narrows as it climbs. */
const TIERS = [
  [[1, 1]],
  [[1, 0.78], [0.7, 1]],
  [[1, 0.6], [0.78, 0.86], [0.5, 1]],
] as const;

/** One tower: setback tiers, lit side toward the centre, a rim on each ledge, lights, an antenna. */
function drawTower(ctx: Ctx, t: Tower, dz: number) {
  // sink gently into the city as it drifts out of range at the near end
  const h = t.h * Math.min(1, (dz - NEAR_Z) / 120 + 0.35);
  const cx = sx(t.x + t.w / 2, dz);
  const full = Math.max(2, sx(t.x + t.w, dz) - sx(t.x, dz));
  if (cx + full < 0 || cx - full >= W) return;
  // towers standing in front of the sun are backlit: dark violet silhouettes with a hot rim
  const backlit = Math.abs(cx - SUN_C.x) < SUN_C.r - 4;
  const [front, sideC, rim] = backlit ? [TOWER.sunFront, TOWER.sunSide, TOWER.sunRim] : [TOWER.front, TOWER.side, TOWER.rim];
  const bot = HORIZON + 6;
  const litLeft = t.x + t.w / 2 > 0;
  let below = bot;
  let topY = bot;
  for (const [wf, hf] of TIERS[t.seed % 3]!) {
    const w = Math.max(2, Math.round(full * wf));
    const x0 = cx - Math.floor(w / 2);
    const top = sy(h * hf, dz);
    const side = Math.max(1, Math.round(w * 0.25));
    px(ctx, litLeft ? x0 - side : x0 + w, top + 1, sideC, side, below - top - 1);
    px(ctx, x0, top, front, w, below - top);
    px(ctx, x0, top, rim, w, 1);
    for (let y = top + 2; y < below; y += 2) {
      const v = hash(t.seed * 7, y);
      // backlit towers: faint floor stripes; the rest: scattered window dots
      if (backlit) {
        if (v < 0.25) px(ctx, x0 + 1, y, TOWER.sunStripe, Math.max(1, w - 2), 1);
        continue;
      }
      for (let x = x0 + 1; x < x0 + w - 1; x += 2) if (hash(x * 3 + t.seed, y) < 0.22) px(ctx, x, y, v < 0.25 ? TOWER.stripeHi : TOWER.dot);
    }
    below = top;
    topY = top;
  }
  if (t.spire) px(ctx, cx, topY - Math.round(full * 0.8), rim, 1, Math.round(full * 0.8));
}

/** The far skyline, drawn back to front. */
export function drawSkyline(ctx: Ctx, time: number) {
  const camZ = time * SPEED * DRIFT;
  const list = TOWERS.map((t) => ({ t, dz: NEAR_Z + ((((t.z - camZ) % DEPTH) + DEPTH) % DEPTH) })).sort((a, b) => b.dz - a.dz);
  for (const { t, dz } of list) if (sy(0, dz) < H) drawTower(ctx, t, dz);
}
