import { between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, H, HORIZON, SEA, W, beach } from "./layout";

/** Shingle strip width at row y: wider toward the viewer. */
export const shingleW = (y: number) => 1 + Math.round((y - HORIZON) * 0.04);

/** Sea colour: deeper far away, turquoise in the shallows along the beach. */
function seaAt(x: number, y: number) {
  const shore = Math.max(0, 1 - (beach(y) - shingleW(y) - x) / 46);
  return ramp(SEA, 0.12 + 0.45 * ((y - HORIZON) / (H - HORIZON)) + 0.45 * shore ** 1.5, x, y);
}

/** Sea, a distant headland on the horizon, and the shingle beach under the cliffs. */
export function paintSea(ctx: Ctx) {
  paintPixels(ctx, 0, HORIZON, W, H - HORIZON, (x, y) => {
    const b = beach(y);
    if (x >= b) return null;
    if (x >= b - shingleW(y)) return (x * 7 + y * 3) % 5 === 0 ? C.pebble : C.shingle;
    if (y === HORIZON) return C.horizon;
    return seaAt(x, y);
  });
  // far headland: green cap over a thin white cliff
  for (let x = 92; x < 150; x++) {
    const k = (x - 92) / 58;
    const top = HORIZON - Math.round(2 + 3 * Math.sin(k * Math.PI) ** 0.6);
    px(ctx, x, top, "#7a8f4a", 1, HORIZON - top - 1);
    if (k > 0.15) px(ctx, x, HORIZON - 2, x % 4 ? C.chalk : C.chalkShade, 1, 2);
  }
}

/** Surf lapping the shingle: a foam line that swells and draws back, and a broken outer line. */
export function drawSurf(ctx: Ctx, t: number) {
  const step = Math.floor(t * 3);
  for (let y = HORIZON + 2; y < H; y++) {
    const edgeX = Math.round(beach(y)) - shingleW(y);
    const near = (y - HORIZON) / (H - HORIZON);
    const swell = Math.round((Math.sin(step * 0.7 - y * 0.12) + 1) * (0.5 + near));
    px(ctx, edgeX - 1 - swell, y, C.foam, 1 + swell, 1);
    const out = edgeX - 4 - Math.round(near * 4) - ((step + y) % 3);
    if ((y + step) % 4 < 2) px(ctx, out, y, C.foam, 1 + Math.round(near * 2), 1);
  }
}

/** Sun glints on the water, stepping on and off. */
export function createGlints(seed = 421) {
  const r = rng(seed);
  const glints = Array.from({ length: 40 }, () => {
    const y = Math.round(between(r, HORIZON + 2, H - 10));
    return { x: Math.round(between(r, 0, beach(y) - 14)), y, p: r() * 10, s: between(r, 0.6, 1.4) };
  });
  return (ctx: Ctx, t: number) => {
    for (const g of glints) {
      const f = Math.floor(t * g.s * 2 + g.p) % 5;
      if (f === 0) px(ctx, g.x, g.y, C.glint, 2, 1);
      else if (f === 1) px(ctx, g.x, g.y, C.glint);
    }
  };
}
