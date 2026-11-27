import { type CloudStrip, createCloudStrips } from "../clouds";
import { bayer, between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD_HIGH, CLOUD_LOW, H, SKY, W } from "./layout";

/** Banded night sky, warming to magenta where the city glows. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => ramp(SKY, Math.min(1, y / 130), x, y, 3));
}

/** Stars stepping through off / dim / bright frames. */
export function createStars(seed = 51) {
  const r = rng(seed);
  const stars = Array.from({ length: 30 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, 0, 48)), p: r() * 10, s: between(r, 0.3, 1) }));
  return (ctx: Ctx, t: number) => {
    for (const s of stars) {
      const phase = Math.floor((t * s.s + s.p) * 2) % 5;
      if (phase === 0) continue;
      px(ctx, s.x, s.y, phase === 2 ? C.star : C.starDim);
    }
  };
}

const STRIPS: CloudStrip[] = [
  { seed: 52, formations: 4, y: [18, 36], rx: [14, 30], ry: [4, 8], streaks: 3, colors: CLOUD_HIGH, speed: 1 },
  { seed: 53, formations: 5, y: [44, 66], rx: [10, 26], ry: [3, 7], streaks: 5, colors: CLOUD_LOW, speed: 2 },
];
export const createClouds = () => createCloudStrips(STRIPS, W, H);

type Beam = { x: number; base: number; core: string; body: string; phase: number };
const BEAMS: Beam[] = [
  { x: 118, base: 89, core: C.cyanHot, body: C.cyanDim, phase: 0 },
  { x: 197, base: 77, core: C.violet, body: C.violetDim, phase: 2 },
  { x: 61, base: 70, core: C.pinkHot, body: C.pinkDim, phase: 4 },
];

/**
 * Searchlights: a solid core with a dithered body that thins out with height.
 * The lean steps a pixel at a time instead of sliding.
 */
export function drawBeams(ctx: Ctx, t: number) {
  for (const b of BEAMS) {
    const lean = Math.round(Math.sin(t * 0.25 + b.phase) * 6) / b.base;
    for (let y = 0; y < b.base; y++) {
      const k = y / b.base;
      const x = Math.round(b.x + (b.base - y) * lean);
      // wider toward the base; inner columns denser than the outer ones
      const half = 2 + Math.round(k * 2);
      for (let dx = -half; dx <= half; dx++) {
        const edge = Math.abs(dx) / half;
        if (bayer(x + dx, y) < (0.25 + 0.6 * k) * (1 - edge * 0.7)) px(ctx, x + dx, y, b.body);
      }
      if (bayer(x, y) < 0.55 + 0.45 * k) px(ctx, x, y, b.core);
      if (k > 0.6 && bayer(x + 1, y) < k - 0.4) px(ctx, x + 1, y, b.core);
    }
  }
}

/** Dithered magenta haze between tower rows: denser lower down. */
export function paintHaze(ctx: Ctx) {
  paintPixels(ctx, 0, 92, W, 50, (x, y) => (bayer(x, y) < ((y - 92) / 50) * 0.6 ? C.haze : null));
}
