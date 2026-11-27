import { between, bayer, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, GROUND, H, HORIZON, SKY, SUN, SUN_C, W } from "./layout";

/**
 * Night sky deepening to violet, the big sun in a smooth dithered gradient wrapped in a magenta
 * halo, a pink haze glowing along the horizon behind the city, and the hazy ground.
 */
export function paintSky(ctx: Ctx) {
  const top = SUN_C.y - SUN_C.r;
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (y > HORIZON) return ramp(GROUND, (y - HORIZON) / (H - HORIZON) / 0.6, x, y, 2);
    const d = Math.hypot(x + 0.5 - SUN_C.x, y + 0.5 - SUN_C.y);
    if (d < SUN_C.r) return ramp(SUN, (y - top) / (HORIZON - top), x, y, 1);
    // halo: dithered rings fading out from the sun's edge
    // a clean magenta rim, then one soft dithered ring
    if (d < SUN_C.r + 2) return C.haloIn;
    if (d < SUN_C.r + 5 && bayer(x, y) < (SUN_C.r + 5 - d) / 4) return C.haloOut;
    // horizon glow, strongest under the sun
    const near = HORIZON - y;
    const glow = (1 - near / 40) * (0.55 + 0.6 * Math.exp(-(((x - SUN_C.x) / 110) ** 2)));
    if (glow > bayer(x, y)) return glow > 0.75 ? C.glowHi : C.glow;
    return ramp(SKY, (y / HORIZON) ** 0.85, x, y, 2);
  });
}

/** Stars scattered over the upper sky, a few twinkling. */
export function createStars(seed = 811) {
  const r = rng(seed);
  const stars = Array.from({ length: 160 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, 0, 150)), p: r() * 10, bright: r() < 0.3 }));
  const visible = stars.filter((s) => Math.hypot(s.x - SUN_C.x, s.y - SUN_C.y) > SUN_C.r + 3);
  return (ctx: Ctx, t: number) => {
    for (const s of visible) {
      const on = Math.floor(t * 1.2 + s.p) % 7;
      if (on === 0) continue;
      px(ctx, s.x, s.y, s.bright && on === 3 ? C.star : C.starDim);
    }
  };
}
