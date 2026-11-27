import { bayer, between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, FUJI, H, HORIZON, SKY, SUN, SUN_RAMP, W } from "./layout";

/** Banded pink sky with a stepped halo around the sun. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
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
    // gaps only on the lower 55%, growing from 1px to 3px
    if (k > 0.45) {
      const gap = 1 + Math.floor((k - 0.45) * 5);
      if ((yy - scroll + 64) % 8 < gap) continue;
    }
    for (let x = -half; x < half; x++) px(ctx, SUN.x + x, yy, ramp(SUN_RAMP, k, SUN.x + x, yy, 4));
  }
}

/** Mt Fuji: snow cap with ragged hem and ridges, rock below, far shore line. */
export function paintFuji(ctx: Ctx) {
  const { x, base, w, h } = FUJI;
  const r = rng(212);
  const hem = Array.from({ length: w }, () => Math.round(between(r, 0, 3)));
  for (let i = 0; i < w; i++) {
    const dx = i - w / 2;
    // concave slopes, flat top
    const top = base - Math.round(h * Math.max(0, 1 - (Math.abs(dx) / (w / 2)) ** 0.75));
    const flat = Math.abs(dx) < 4 ? base - h + 1 : top;
    for (let y = flat; y < base; y++) {
      const depth = y - (base - h);
      const snowLine = 15 + hem[i]! - Math.floor(Math.abs(dx) / 10);
      const lit = dx < 0;
      let c: string = depth < snowLine ? (lit ? C.snow : C.snowShade) : lit ? C.rock : C.rockDark;
      // ridges running down the snow
      if (depth < snowLine && depth > 3 && (i + Math.floor(depth / 2)) % 6 === 0) c = lit ? C.snowShade : C.rock;
      px(ctx, x + dx, y, c);
    }
  }
  // the far sea: a dark band with teal ripples
  for (let y = HORIZON; y < H; y++)
    for (let xx = 0; xx < W; xx++) px(ctx, xx, y, (xx * 3 + y * 7) % 23 === 0 ? C.teal : y === HORIZON ? C.aqua : C.deep);
}

/** Small flat pink clouds high up, drifting. */
export function createClouds(seed = 220) {
  const r = rng(seed);
  const clouds = Array.from({ length: 4 }, () => ({ x: between(r, 0, W), y: Math.round(between(r, 10, 60)), w: Math.round(between(r, 24, 48)), s: between(r, 1, 2.5) }));
  return (ctx: Ctx, t: number) => {
    for (const c of clouds) {
      const x = Math.floor(((c.x + t * c.s) % (W + c.w)) - c.w);
      px(ctx, x + 6, c.y, C.cloudLit, c.w - 14, 1);
      px(ctx, x + 2, c.y + 1, C.cloud, c.w - 4, 2);
      px(ctx, x, c.y + 3, C.cloud, c.w, 1);
    }
  };
}
