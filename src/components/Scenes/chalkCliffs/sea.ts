import { between, hash, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, H, HORIZON, SEA, W, X0, bottom } from "./layout";

/** Shingle strip height under the cliffs at x: thicker toward the viewer. */
export const shingle = (x: number) => 1 + Math.round(Math.max(0, x - X0) * 0.012);

/**
 * Sea: deep blue far away, lighter toward the viewer, turquoise where chalk clouds the water
 * at the cliff foot; sparse lighter wave dashes spaced out by perspective.
 */
function seaAt(x: number, y: number) {
  const depth = (y - HORIZON) / (H - HORIZON);
  const below = x > X0 ? y - bottom(x) - shingle(x) : 99;
  const chalky = below >= 0 ? Math.max(0, 1 - below / 16) : 0;
  let t = 0.1 + 0.45 * depth + 0.42 * chalky;
  const dash = Math.round(3 + depth * 9);
  if (y % 2 === 0 && hash(Math.floor((x + y * 3) / dash), y) < 0.07) t += 0.18;
  return ramp(SEA, t, x, y);
}

/** Sea, a far headland on the horizon, and the shingle at the cliff foot. */
export function paintSea(ctx: Ctx) {
  paintPixels(ctx, 0, HORIZON, W, H - HORIZON, (x, y) => {
    if (y === HORIZON) return C.horizon;
    if (x > X0) {
      const b = bottom(x);
      if (y < b) return null;
      if (y < b + shingle(x)) return hash(x, y) < 0.25 ? C.pebble : C.shingle;
    }
    return seaAt(x, y);
  });
  // far headland across the bay: green cap over a thin white cliff
  for (let x = 54; x < 104; x++) {
    const k = (x - 54) / 50;
    const t = HORIZON - Math.round(1 + 3 * Math.sin(k * Math.PI) ** 0.6);
    px(ctx, x, t, "#7a8f4a", 1, HORIZON - t - 1);
    if (k > 0.2 && k < 0.9) px(ctx, x, HORIZON - 1, x % 4 ? C.chalk : C.chalkShade, 1, 1);
  }
}

/** Surf along the cliff foot: a foam line that swells and draws back, with a broken outer line. */
export function drawSurf(ctx: Ctx, t: number) {
  const step = Math.floor(t * 3);
  for (let x = X0 + 2; x < W; x++) {
    const near = (x - X0) / (W - X0);
    const y = Math.round(bottom(x)) + shingle(x);
    const swell = Math.round((Math.sin(step * 0.7 - x * 0.09) + 1) * (0.4 + near));
    px(ctx, x, y, C.foam, 1, 1 + swell);
    if ((x + step * 2) % 7 < 3) px(ctx, x, y + 3 + Math.round(near * 3) + (step % 2), C.foam);
  }
}

/** Sun glints on the open water, stepping on and off. */
export function createGlints(seed = 421) {
  const r = rng(seed);
  const glints = Array.from({ length: 40 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, HORIZON + 2, H - 20)), p: r() * 10, s: between(r, 0.6, 1.4) }));
  return (ctx: Ctx, t: number) => {
    for (const g of glints) {
      if (g.x > X0 && g.y < bottom(g.x) + 4) continue;
      const f = Math.floor(t * g.s * 2 + g.p) % 5;
      if (f === 0) px(ctx, g.x, g.y, C.glint, 2, 1);
      else if (f === 1) px(ctx, g.x, g.y, C.glint);
    }
  };
}
