import { createPuffClouds, type PuffCloud } from "../clouds";
import { between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD, HAZE, HORIZON, SKY, W } from "./layout";

/** Height of the haze bank above the horizon at x: lumpy, like distant cumulus. */
const hazeTop = (x: number) => HORIZON - 6 - 5 * Math.abs(Math.sin(x * 0.043 + 0.5)) * (0.6 + 0.4 * Math.sin(x * 0.013)) - 3 * Math.abs(Math.sin(x * 0.13 + 1)) - 1.5 * Math.abs(Math.sin(x * 0.31));

/** Banded blue sky with a lumpy haze bank sitting on the horizon. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => {
    const top = Math.round(hazeTop(x));
    if (y >= top) return y === top ? HAZE[0] : ramp(HAZE, (y - top) / (HORIZON - top), x, y);
    return ramp(SKY, (y / HORIZON) ** 0.9, x, y);
  });
}

const CLOUDS: PuffCloud[] = [
  { x: 10, y: 8, w: 40, speed: 1.4, seed: 401 },
  { x: 120, y: 14, w: 58, speed: 1, seed: 402 },
  { x: 230, y: 4, w: 46, speed: 1.2, seed: 403 },
  { x: 60, y: 36, w: 30, speed: 2, seed: 404 },
  { x: 180, y: 42, w: 36, speed: 1.8, seed: 405 },
  { x: 280, y: 34, w: 26, speed: 2.2, seed: 406 },
  { x: 150, y: 54, w: 22, speed: 2.6, seed: 407 },
];

export const createClouds = () => createPuffClouds(CLOUDS, CLOUD, W);

const WINGS = [
  [[-3, -1], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -1]],
  [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0]],
  [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 1]],
] as const;

/** Gulls gliding over the bay, flapping now and then. */
export function createGulls(seed = 411) {
  const r = rng(seed);
  const gulls = Array.from({ length: 3 }, () => ({ x: between(r, 0, W), y: between(r, 60, 110), s: between(r, 6, 10), p: r() * 10 }));
  return (ctx: Ctx, t: number) => {
    for (const g of gulls) {
      const x = Math.floor((g.x + t * g.s) % (W + 20)) - 10;
      const y = Math.round(g.y + Math.sin(t * 0.6 + g.p) * 3);
      const flap = Math.floor(t * 4 + g.p) % 8;
      const wings = WINGS[[0, 1, 2, 1, 0, 0, 0, 0][flap]!]!;
      for (const [dx, dy] of wings) px(ctx, x + dx, y + dy, C.gull);
      px(ctx, x, y + 1, C.gullShade);
    }
  };
}
