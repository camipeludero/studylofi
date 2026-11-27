import { createCumulus, shadeCircles, type Circle } from "../clouds";
import { between, layer, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD, HAZE, HORIZON, SKY, W } from "./layout";

/** Banded blue sky with distant puffs of haze piled on the horizon. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => ramp(SKY, (y / HORIZON) ** 0.9, x, y));
  const r = rng(451);
  const puffs: Circle[] = [];
  for (let x = -6; x < W + 6; x += between(r, 5, 13)) puffs.push({ x, y: HORIZON - 1, r: between(r, 3, 9) * (r() < 0.2 ? 1.5 : 1) });
  const haze = layer(W, HORIZON);
  shadeCircles(haze.ctx, W, HORIZON, puffs, [HAZE[0], HAZE[1], HAZE[2]], HORIZON - 1);
  ctx.drawImage(haze.canvas, 0, 0);
}

const CLOUDS = [
  { x: 8, y: 6, w: 52, speed: 1.2, seed: 461 },
  { x: 118, y: 16, w: 70, speed: 0.9, seed: 462 },
  { x: 236, y: 2, w: 58, speed: 1, seed: 463 },
  { x: 70, y: 40, w: 30, speed: 1.8, seed: 464 },
  { x: 196, y: 36, w: 38, speed: 1.5, seed: 465 },
  { x: 290, y: 30, w: 24, speed: 2, seed: 466 },
];

/** Cumulus drifting right in whole pixels, wrapping around. */
export const createClouds = () => createCumulus(CLOUDS, CLOUD, W);

const WINGS = [
  [[-3, -1], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -1]],
  [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0]],
  [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 1]],
] as const;

/** Gulls gliding over the bay, flapping now and then. */
export function createGulls(seed = 411) {
  const r = rng(seed);
  const gulls = Array.from({ length: 3 }, () => ({ x: between(r, 0, W), y: between(r, 50, 100), s: between(r, 6, 10), p: r() * 10 }));
  return (ctx: Ctx, t: number) => {
    for (const g of gulls) {
      const x = Math.floor((g.x + t * g.s) % (W + 20)) - 10;
      const y = Math.round(g.y + Math.sin(t * 0.6 + g.p) * 3);
      const flap = Math.floor(t * 4 + g.p) % 8;
      for (const [dx, dy] of WINGS[[0, 1, 2, 1, 0, 0, 0, 0][flap]!]!) px(ctx, x + dx, y + dy, C.gull);
      px(ctx, x, y + 1, C.gullShade);
    }
  };
}
