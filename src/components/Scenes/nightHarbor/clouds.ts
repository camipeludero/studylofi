import { bayer, between, layer, paintPixels, rng, type Ctx } from "../pixel";
import { CLOUD_FAR, CLOUD_MID, CLOUD_NEAR, HORIZON, W } from "./layout";

/** Periodic in W so the strip tiles seamlessly. */
const wave = (x: number, k: number, phase: number) => Math.sin((x / W) * Math.PI * 2 * k + phase);

type Bank = { base: (x: number) => number; step: number; r: [number, number]; colors: readonly string[]; speed: number };

const BANKS: Bank[] = [
  { base: (x) => 70 + 12 * wave(x, 1, 1) + 5 * wave(x, 3, 0), step: 9, r: [8, 16], colors: CLOUD_MID, speed: 1.2 },
  { base: (x) => 95 + 6 * wave(x, 2, 2), step: 8, r: [6, 12], colors: CLOUD_NEAR, speed: 2 },
];

type Mask = { at: (x: number, y: number) => boolean; set: (x: number, y: number) => void };

function mask(): Mask {
  const m = new Uint8Array(W * HORIZON);
  const i = (x: number, y: number) => y * W + (((x % W) + W) % W);
  return {
    at: (x, y) => y >= 0 && y < HORIZON && m[i(x, y)] === 1,
    set: (x, y) => {
      if (y >= 0 && y < HORIZON) m[i(x, y)] = 1;
    },
  };
}

/**
 * Shade a mask lit from above: rim on the top edge, a lit band under it, body, and shadow
 * deep inside the bank. Band seams are checker-dithered.
 */
function shade(ctx: Ctx, m: Mask, colors: readonly string[]) {
  const [shadow, body, lit, rim] = colors;
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => {
    if (!m.at(x, y)) return null;
    let above = 0;
    while (above < 12 && m.at(x, y - above - 1)) above++;
    const checker = bayer(x, y) < 0.5;
    if (above === 0) return rim!;
    if (above <= 2) return lit!;
    if (above === 3) return checker ? lit! : body!;
    if (above < 10) return body!;
    if (above === 10) return checker ? body! : shadow!;
    return shadow!;
  });
}

/** Rolling cloud bank: overlapping puffs on a wavy base, solid down to the horizon. */
function paintBank(ctx: Ctx, b: Bank, seed: number) {
  const r = rng(seed);
  const m = mask();
  const puffs: [number, number, number][] = [];
  for (let x = 0; x < W; x += between(r, b.step * 0.6, b.step * 1.4)) {
    const rad = Math.round(between(r, ...b.r));
    puffs.push([x, b.base(x) - rad * 0.4 + between(r, -2, 2), rad]);
  }
  for (const [cx, cy, rad] of puffs)
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++)
      for (let x = Math.floor(cx - rad); x <= cx + rad; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) m.set(x, y);
  for (let x = 0; x < W; x++) for (let y = Math.round(b.base(x)); y < HORIZON; y++) m.set(x, y);
  shade(ctx, m, b.colors);
}

/** Thin high streaks: a lit top row over a body row. */
function paintWisps(ctx: Ctx, seed: number) {
  const r = rng(seed);
  const m = mask();
  for (let i = 0; i < 9; i++) {
    const [x, y, len] = [Math.round(between(r, 0, W)), Math.round(between(r, 20, 56)), Math.round(between(r, 14, 40))];
    for (let k = 0; k < len; k++) m.set(x + k, y + 1);
    for (let k = 3; k < len - 3; k++) m.set(x + k, y);
  }
  const [, body, lit] = CLOUD_FAR;
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => (m.at(x, y) ? (m.at(x, y - 1) ? body! : lit!) : null));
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
      const off = Math.floor(t * s.speed) % W;
      ctx.drawImage(s.canvas, -off, 0);
      ctx.drawImage(s.canvas, W - off, 0);
    }
  };
}
