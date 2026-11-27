import { between, bayer, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, GROUND, H, HORIZON, SKY, SUN, SUN_C, W } from "./layout";

/** Night sky deepening to violet, the big banded sun, a violet glow on the horizon, the hazy ground. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (y > HORIZON) return ramp(GROUND, (y - HORIZON) / (H - HORIZON) / 0.6, x, y, 2);
    const d = Math.hypot(x + 0.5 - SUN_C.x, y + 0.5 - SUN_C.y);
    if (d < SUN_C.r) return ramp(SUN, (y - (SUN_C.y - SUN_C.r)) / (HORIZON - (SUN_C.y - SUN_C.r)), x, y, 1.5);
    // a thin dithered halo hugging the sun
    if (d < SUN_C.r + 2 && bayer(x, y) < (SUN_C.r + 2 - d) / 3) return "#c020c8";
    // haze glow along the horizon
    const near = HORIZON - y;
    if (near < 3) return near < 1 ? C.glowHi : bayer(x, y) < 0.5 ? C.glow : SKY[6];
    return ramp(SKY, (y / HORIZON) ** 0.85, x, y, 2);
  });
}

/** Stars scattered over the upper sky, a few twinkling. */
export function createStars(seed = 811) {
  const r = rng(seed);
  const stars = Array.from({ length: 70 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, 0, 70)), p: r() * 10, bright: r() < 0.3 }));
  const visible = stars.filter((s) => Math.hypot(s.x - SUN_C.x, s.y - SUN_C.y) > SUN_C.r + 3);
  return (ctx: Ctx, t: number) => {
    for (const s of visible) {
      const on = Math.floor(t * 1.2 + s.p) % 7;
      if (on === 0) continue;
      px(ctx, s.x, s.y, s.bright && on === 3 ? C.star : C.starDim);
    }
  };
}
