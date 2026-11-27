import { createCumulus } from "../clouds";
import { between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD, SKY, W, river, RIVER_TOP } from "./layout";

/** Banded blue sky warming to pale gold at the horizon. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, 110, (x, y) => ramp(SKY, (y / 104) ** 1.1, x, y, 5));
}

const CLOUDS = [
  { x: 10, y: 4, w: 76, speed: 0.8, seed: 781 },
  { x: 120, y: 18, w: 58, speed: 1.1, seed: 782 },
  { x: 200, y: 40, w: 34, speed: 1.6, seed: 783 },
  { x: 60, y: 46, w: 26, speed: 2, seed: 784 },
  { x: 290, y: 10, w: 48, speed: 1, seed: 785 },
];

/** Cumulus drifting right, wrapping around. */
export const createClouds = () => createCumulus(CLOUDS, CLOUD, W);

const WINGS = [
  [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]],
  [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]],
  [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]],
] as const;

/** A small flock crossing the valley, flapping in turn. */
export function createBirds(seed = 791) {
  const r = rng(seed);
  const birds = Array.from({ length: 4 }, (_, i) => ({ dx: i * 7 + between(r, -2, 2), dy: (i % 2) * 4 + between(r, -1, 1), p: r() * 8 }));
  return (ctx: Ctx, t: number) => {
    const lead = ((t * 9) % (W + 80)) - 40;
    for (const b of birds) {
      const x = Math.round(lead - b.dx);
      const y = Math.round(58 + b.dy + Math.sin(t * 0.7 + b.p) * 2);
      const flap = [0, 1, 2, 1, 0, 0, 0][Math.floor(t * 5 + b.p) % 7]!;
      for (const [dx, dy] of WINGS[flap]!) px(ctx, x + dx, y + dy, C.bird);
    }
  };
}

/** Sun glints sparkling on the river. */
export function createGlints(seed = 795) {
  const r = rng(seed);
  const glints = Array.from({ length: 14 }, () => {
    const y = Math.round(between(r, RIVER_TOP + 4, RIVER_TOP + 34));
    const { cx, half } = river(y);
    return { x: Math.round(cx + between(r, -half, half) * 0.7), y, p: r() * 10 };
  });
  return (ctx: Ctx, t: number) => {
    for (const g of glints) {
      const f = Math.floor(t * 1.5 + g.p) % 5;
      if (f === 0) px(ctx, g.x, g.y, C.wing, 2, 1);
      else if (f === 1) px(ctx, g.x, g.y, C.wing);
    }
  };
}

/** Two butterflies fluttering over the meadow. */
export function createButterflies() {
  const flies = [
    { x: 130, y: 150, p: 0, c: C.flag },
    { x: 46, y: 132, p: 3, c: C.wing },
  ];
  return (ctx: Ctx, t: number) => {
    for (const f of flies) {
      const x = Math.round(f.x + Math.sin(t * 0.4 + f.p) * 22 + Math.sin(t * 1.3 + f.p) * 4);
      const y = Math.round(f.y + Math.sin(t * 0.9 + f.p) * 6 + Math.sin(t * 3 + f.p));
      const open = Math.floor(t * 8 + f.p) % 2 === 0;
      if (open) {
        px(ctx, x - 1, y, f.c);
        px(ctx, x + 1, y, f.c);
      } else px(ctx, x, y - 1, f.c);
      px(ctx, x, y, C.bird);
    }
  };
}
