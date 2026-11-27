import { between, layer, paintPixels, px, rng, type Ctx } from "../pixel";
import { H, INK, PAPER, W, lit } from "./layout";

const MOON = { x: 204, y: 30, r: 13 };
const CRATERS = [[-4, -3, 3], [5, 2, 2], [-2, 6, 2], [3, -6, 1]] as const;

/** Ink sky; the city glow rises as an ordered-dither gradient; a cratered moon with a stepped halo. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    const d = Math.hypot(x + 0.5 - MOON.x, y + 0.5 - MOON.y);
    if (d < MOON.r) {
      const crater = CRATERS.some(([cx, cy, r]) => Math.hypot(x - MOON.x - cx, y - MOON.y - cy) < r);
      // crescent shading: right edge dithered, craters as ink rings
      if (crater) return Math.hypot(x - MOON.x, y - MOON.y) % 2 < 1 ? INK : PAPER;
      return x - MOON.x > MOON.r * 0.55 && lit(x, y, 0.5) ? INK : PAPER;
    }
    if (d < MOON.r + 2) return INK;
    if (d < MOON.r + 4) return lit(x, y, 0.25) ? PAPER : INK;
    if (d < MOON.r + 7) return lit(x, y, 0.07) ? PAPER : INK;
    // city glow as clean stepped bands, not a continuous gradient
    const level = y < 80 ? 0 : y < 88 ? 0.06 : y < 96 ? 0.125 : y < 106 ? 0.25 : 0.5;
    return lit(x, y, level) ? PAPER : INK;
  });
}

/** Stars stepping through off / dot / cross frames. */
export function createStars(seed = 51) {
  const r = rng(seed);
  const stars = Array.from({ length: 34 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, 0, 56)), p: r() * 10, s: between(r, 0.3, 1), big: r() < 0.2 }));
  return (ctx: Ctx, t: number) => {
    for (const s of stars) {
      const f = Math.floor((t * s.s + s.p) * 2) % 5;
      if (f === 0) continue;
      px(ctx, s.x, s.y, PAPER);
      if (s.big && f === 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) px(ctx, s.x + dx, s.y + dy, PAPER);
    }
  };
}

type Strip = { y: number; n: number; speed: number; seed: number };

/** Puffy clouds: paper outline, ink body, dithered underside lit by the city. Tiles in x. */
function paintClouds(ctx: Ctx, s: Strip) {
  const r = rng(s.seed);
  const mask = new Uint8Array(W * H);
  const at = (x: number, y: number) => y >= 0 && y < H && mask[y * W + (((x % W) + W) % W)] === 1;
  for (let i = 0; i < s.n; i++) {
    const cx = between(r, 0, W);
    const cy = s.y + between(r, -6, 6);
    const puffs = Array.from({ length: 5 }, () => [cx + between(r, -22, 22), cy + between(r, -4, 1), between(r, 6, 11)] as const);
    for (const [px0, py0, rad] of puffs)
      for (let y = Math.floor(py0 - rad); y <= cy + 3; y++)
        for (let x = Math.floor(px0 - rad); x <= px0 + rad; x++) if (Math.hypot(x - px0, Math.min(0, y - py0)) <= rad && y < H) mask[y * W + (((x % W) + W) % W)] = 1;
  }
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (!at(x, y)) return null;
    if (!at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1)) return PAPER;
    let below = 0;
    while (below < 5 && at(x, y + below + 1)) below++;
    const level = below <= 1 ? 0.5 : below <= 2 ? 0.25 : 0;
    return lit(x, y, level) ? PAPER : INK;
  });
}

export function createClouds() {
  const strips = [
    { y: 24, n: 2, speed: 1, seed: 52 },
    { y: 56, n: 3, speed: 2, seed: 53 },
  ].map((s) => {
    const { canvas, ctx } = layer(W, H);
    paintClouds(ctx, s);
    return { canvas, speed: s.speed };
  });
  return (ctx: Ctx, t: number) => {
    for (const s of strips) {
      const off = Math.floor(t * s.speed) % W;
      ctx.drawImage(s.canvas, -off, 0);
      ctx.drawImage(s.canvas, W - off, 0);
    }
  };
}

const BEAMS = [
  { x: 118, base: 89, phase: 0 },
  { x: 197, base: 77, phase: 2 },
  { x: 61, base: 70, phase: 4 },
];

/** Searchlights as dither bands: 50% core, 25% body, sparse edges, widening upward; lean steps 1px. */
export function drawBeams(ctx: Ctx, t: number) {
  for (const b of BEAMS) {
    const lean = Math.round(Math.sin(t * 0.25 + b.phase) * 10) / b.base;
    for (let y = 0; y < b.base; y++) {
      const k = 1 - y / b.base;
      const half = 1 + Math.round(k * 4);
      const x = Math.round(b.x + (b.base - y) * lean);
      for (let dx = -half; dx <= half; dx++) {
        const e = Math.abs(dx) / half;
        const level = e < 0.25 ? 0.25 : e < 0.7 ? 0.125 : 0.04;
        if (lit(x + dx, y, level)) px(ctx, x + dx, y, PAPER);
      }
    }
  }
}
