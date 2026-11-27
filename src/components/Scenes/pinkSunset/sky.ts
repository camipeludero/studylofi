import { type CloudStrip, createCloudStrips } from "../clouds";
import { bayer, between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD_HIGH, CLOUD_LOW, CLOUD_MID, HORIZON, SKY, SUN, W } from "./layout";

/** Sky brightness at (x, y): the gradient, warmed toward the horizon near the sun. */
const skyT = (x: number, y: number) => y / HORIZON + 0.1 * Math.max(0, 1 - Math.hypot((x - SUN.x) * 0.6, (y - SUN.y) * 1.4) / 80);
export const skyAt = (x: number, y: number) => ramp(SKY, skyT(x, y), x, y);

/** Dithered banded sky, stepped sun halo, and a sun cut by thin bands of sky. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => {
    const d = Math.hypot(x + 0.5 - SUN.x, y + 0.5 - SUN.y);
    if (d < SUN.r) return [-1, -4, -7].includes(y - SUN.y) ? SKY[6] : C.sun;
    // halo: solid ring, then a checker ring, then a sparse ring
    if (d < SUN.r + 2) return C.halo;
    if (d < SUN.r + 5 && bayer(x, y) < 0.5) return C.halo;
    if (d < SUN.r + 9 && bayer(x, y) < 0.19) return C.halo;
    return skyAt(x, y);
  });
}

/** Stars in the dusk band: dim, bright, or a little cross, stepped like sprite frames. */
export function createStars(seed = 141) {
  const r = rng(seed);
  const stars = Array.from({ length: 24 }, () => ({ x: Math.round(between(r, 2, W - 2)), y: Math.round(between(r, 2, 32)), p: r() * 10, s: between(r, 0.4, 1.2) }));
  return (ctx: Ctx, t: number) => {
    for (const s of stars) {
      const phase = Math.floor((t * s.s + s.p) * 2) % 6;
      if (phase === 0) continue;
      px(ctx, s.x, s.y, phase === 3 ? C.star : C.starDim);
      if (phase === 3 && s.p > 7) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) px(ctx, s.x + dx, s.y + dy, C.starDim);
    }
  };
}

const STRIPS: CloudStrip[] = [
  { seed: 151, formations: 5, y: [16, 40], rx: [12, 28], ry: [4, 8], streaks: 3, colors: CLOUD_HIGH, speed: 1 },
  { seed: 152, formations: 5, y: [52, 82], rx: [10, 24], ry: [3, 7], streaks: 5, colors: CLOUD_MID, speed: 2 },
  { seed: 153, formations: 4, y: [88, 104], rx: [6, 18], ry: [1, 3], streaks: 7, colors: CLOUD_LOW, speed: 3 },
];

export const createClouds = () => createCloudStrips(STRIPS, W, HORIZON);
