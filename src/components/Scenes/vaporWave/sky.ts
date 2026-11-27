import { bayer, between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, FUJI, H, HORIZON, SKY, SUN, SUN_RAMP, W } from "./layout";
import { hash } from "./mask";

/** Banded pink sky with a stepped halo around the sun. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => {
    const d = Math.hypot(x + 0.5 - SUN.x, y + 0.5 - SUN.y);
    if (d < SUN.r + 3) return C.halo;
    if (d < SUN.r + 7 && bayer(x, y) < 0.5) return C.halo;
    if (d < SUN.r + 12 && bayer(x, y) < 0.19) return C.halo;
    return ramp(SKY, y / HORIZON, x, y);
  });
}

/**
 * Retro sun: banded top to bottom, cut by sky-coloured gaps that thicken toward the
 * horizon and scroll down a pixel at a time.
 */
export function drawSun(ctx: Ctx, t: number) {
  const scroll = Math.floor(t * 4) % 8;
  for (let y = -SUN.r; y < SUN.r; y++) {
    const yy = SUN.y + y;
    if (yy >= HORIZON) break;
    const half = Math.round(Math.sqrt(SUN.r ** 2 - (y + 0.5) ** 2));
    const k = (y + SUN.r) / (2 * SUN.r);
    if (k > 0.45 && (yy - scroll + 64) % 8 < 1 + Math.floor((k - 0.45) * 5)) continue;
    for (let x = -half; x < half; x++) px(ctx, SUN.x + x, yy, ramp(SUN_RAMP, k, SUN.x + x, yy, 4));
  }
}

/** Mt Fuji (concave slopes, snow running down in streaks) and the far sea. */
export function paintFuji(ctx: Ctx) {
  const { x, base, w, h } = FUJI;
  const half = w / 2;
  for (let i = -half; i <= half; i++) {
    const k = Math.abs(i) / half;
    const top = base - Math.round(Math.min(h, h * 1.15 * (1 - k) ** 1.7));
    const snow = base - h + 6 + ((Math.abs(i) * 7) % 5) + (k < 0.3 ? 3 : 0);
    for (let y = top; y < base; y++) px(ctx, x + i, y, y < snow ? (i < 0 ? C.snow : C.snowShade) : i < 0 ? C.rock : C.rockDark);
  }
  paintPixels(ctx, 0, HORIZON, W, H - HORIZON, (xx, y) => {
    if (y === HORIZON) return C.aqua;
    return hash(Math.floor(xx / 5), y) < 0.05 && y % 2 === 0 ? C.teal : C.deep;
  });
}

/** The sun's reflection: dashes in its colours under it, wobbling in whole pixels. */
export function drawReflection(ctx: Ctx, t: number) {
  const step = Math.floor(t * 3);
  for (let y = HORIZON + 2; y < H; y += 2) {
    const k = (y - HORIZON) / (H - HORIZON);
    const half = Math.round(SUN.r * (0.8 - k * 0.5));
    for (let x = -half; x < half; x += 6) {
      if (hash(x + step, y) < 0.35) continue;
      px(ctx, SUN.x + x + Math.round(hash(x, y + step) * 2), y, k < 0.3 ? SUN_RAMP[4] : SUN_RAMP[2], 3 + Math.round(hash(y, x) * 2), 1);
    }
  }
}

/** Small flat pink clouds high up, drifting. */
export function createClouds(seed = 220) {
  const r = rng(seed);
  const clouds = Array.from({ length: 4 }, () => ({ x: between(r, 0, W), y: Math.round(between(r, 8, 56)), w: Math.round(between(r, 24, 48)), s: between(r, 1, 2.5) }));
  return (ctx: Ctx, t: number) => {
    for (const c of clouds) {
      const x = Math.floor(((c.x + t * c.s) % (W + c.w)) - c.w);
      px(ctx, x + 6, c.y, C.cloudLit, c.w - 14, 1);
      px(ctx, x + 2, c.y + 1, C.cloud, c.w - 4, 2);
      px(ctx, x, c.y + 3, C.cloud, c.w, 1);
    }
  };
}
