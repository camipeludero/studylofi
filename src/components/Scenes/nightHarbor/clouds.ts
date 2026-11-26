import { between, blob, layer, px, rng, type Ctx } from "../pixel";
import { C, HORIZON, W } from "./layout";

type Bank = { base: (x: number) => number; step: number; r: [number, number]; color: string; light: string; speed: number };

/** Periodic in W so the strip tiles seamlessly. */
const wave = (x: number, k: number, phase: number) => Math.sin((x / W) * Math.PI * 2 * k + phase);

const BANKS: Bank[] = [
  { base: (x) => 70 + 12 * wave(x, 1, 1) + 5 * wave(x, 3, 0), step: 9, r: [8, 16], color: C.cloudMid, light: C.cloudMidLight, speed: 1.2 },
  { base: (x) => 95 + 6 * wave(x, 2, 2), step: 8, r: [6, 12], color: C.cloudNear, light: C.cloudNearLight, speed: 2 },
];

/** Rolling cloud bank: puffs along a wavy base with lit tops, solid below. */
function paintBank(ctx: Ctx, b: Bank, seed: number) {
  const r = rng(seed);
  const puffs: [number, number, number][] = [];
  for (let x = 0; x < W; x += between(r, b.step * 0.6, b.step * 1.4)) {
    const rad = Math.round(between(r, ...b.r));
    puffs.push([x, b.base(x) - rad * 0.4 + between(r, -2, 2), rad]);
  }
  for (const dx of [-W, 0, W]) {
    for (const [x, y, rad] of puffs) blob(ctx, x + dx, y, rad, b.light);
    for (const [x, y, rad] of puffs) blob(ctx, x + dx, y + 2, rad, b.color);
  }
  for (let x = 0; x < W; x++) {
    const top = Math.round(b.base(x));
    px(ctx, x, top, b.color, 1, HORIZON - top);
  }
}

/** Thin high streaks. */
function paintWisps(ctx: Ctx, seed: number) {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const [x, y, len] = [between(r, 0, W), between(r, 20, 56), Math.round(between(r, 14, 40))];
    for (const dx of [-W, 0, W]) {
      px(ctx, x + dx + 3, y, C.cloudFarLight, len - 6, 1);
      px(ctx, x + dx, y + 1, C.cloudFar, len, 2);
    }
  }
}

export function createClouds() {
  const strips = [
    { paint: (ctx: Ctx) => paintWisps(ctx, 29), speed: 0.6 },
    ...BANKS.map((b, i) => ({ paint: (ctx: Ctx) => paintBank(ctx, b, 30 + i), speed: b.speed })),
  ].map(({ paint, speed }) => {
    const { canvas, ctx } = layer(W, HORIZON);
    paint(ctx);
    return { canvas, speed };
  });
  return (ctx: Ctx, t: number) => {
    for (const s of strips) {
      const off = Math.round((t * s.speed) % W);
      ctx.drawImage(s.canvas, -off, 0);
      ctx.drawImage(s.canvas, W - off, 0);
    }
  };
}
