import { between, layer, paintPixels, px, rng, type Ctx } from "../pixel";
import { H, INK, PAPER, W, lit } from "./layout";

const MOON = { x: 202, y: 30, r: 11 };
/** Centre of the circle cut out of the moon to leave a crescent. */
const CUT = { x: MOON.x - 6, y: MOON.y - 4, r: 10 };

/** Ink sky with a crescent moon; the city glow rises from the horizon in clean stepped bands. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    const d = Math.hypot(x + 0.5 - MOON.x, y + 0.5 - MOON.y);
    const cut = Math.hypot(x + 0.5 - CUT.x, y + 0.5 - CUT.y);
    if (d < MOON.r) return cut < CUT.r ? INK : PAPER;
    // faint halo on the lit side only
    if (d < MOON.r + 3 && cut > CUT.r + 2) return lit(x, y, 0.125) ? PAPER : INK;
    const level = y < 90 ? 0 : y < 104 ? 0.06 : 0.125;
    return lit(x, y, level) ? PAPER : INK;
  });
}

/** Stars stepping through off / dot / cross frames. */
export function createStars(seed = 51) {
  const r = rng(seed);
  const stars = Array.from({ length: 30 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, 0, 70)), p: r() * 10, s: between(r, 0.3, 1), big: r() < 0.2 }));
  return (ctx: Ctx, t: number) => {
    for (const s of stars) {
      if (Math.hypot(s.x - MOON.x, s.y - MOON.y) < MOON.r + 4) continue;
      const f = Math.floor((t * s.s + s.p) * 2) % 5;
      if (f === 0) continue;
      px(ctx, s.x, s.y, PAPER);
      if (s.big && f === 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) px(ctx, s.x + dx, s.y + dy, PAPER);
    }
  };
}

type Strip = { y: number; n: number; speed: number; seed: number };

/**
 * Moonlit clouds: a paper rim along the top and upper sides, shading that steps from 50% to
 * ink going down, and a dithered underside instead of a hard bottom line. Tiles in x.
 */
function paintClouds(ctx: Ctx, s: Strip) {
  const r = rng(s.seed);
  const mask = new Uint8Array(W * H);
  const at = (x: number, y: number) => y >= 0 && y < H && mask[y * W + (((x % W) + W) % W)] === 1;
  for (let i = 0; i < s.n; i++) {
    const cx = (i + between(r, 0.1, 0.6)) * (W / s.n);
    const cy = s.y + between(r, -3, 3);
    const puffs = Array.from({ length: 4 }, (_, k) => [cx + (k - 1.5) * between(r, 7, 11), cy - between(r, 0, 4), between(r, 5, 9)] as const);
    for (const [px0, py0, rad] of puffs)
      for (let y = Math.floor(py0 - rad); y <= cy + 2; y++)
        for (let x = Math.floor(px0 - rad); x <= px0 + rad; x++) if (Math.hypot(x - px0, Math.min(0, y - py0)) <= rad && y >= 0 && y < H) mask[y * W + (((x % W) + W) % W)] = 1;
  }
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (!at(x, y)) return null;
    let above = 0;
    while (above < 6 && at(x, y - above - 1)) above++;
    if (above === 0) return PAPER;
    if (!at(x, y + 1)) return lit(x, y, 0.25) ? PAPER : INK;
    if ((!at(x - 1, y) || !at(x + 1, y)) && above < 4) return PAPER;
    const level = above <= 1 ? 0.5 : above <= 3 ? 0.25 : above <= 4 ? 0.06 : 0;
    return lit(x, y, level) ? PAPER : INK;
  });
}

export function createClouds() {
  const strips = [
    { y: 18, n: 2, speed: 1, seed: 52 },
    { y: 58, n: 3, speed: 2, seed: 54 },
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
  { x: 92, base: 100, phase: 0 },
  { x: 150, base: 96, phase: 2.5 },
];

/** Searchlights: dotted paper edges with a sparse fill, widening upward; the sweep steps 1px. */
export function drawBeams(ctx: Ctx, t: number) {
  for (const b of BEAMS) {
    const lean = Math.round(Math.sin(t * 0.2 + b.phase) * 28) / b.base;
    for (let y = 0; y < b.base; y++) {
      const half = 1 + Math.round((1 - y / b.base) * 6);
      const x = Math.round(b.x + (b.base - y) * lean);
      for (let dx = -half; dx <= half; dx++) {
        const edge = Math.abs(dx) === half;
        if (edge ? y % 2 === 0 : lit(x + dx, y, 0.06)) px(ctx, x + dx, y, PAPER);
      }
    }
  }
}
