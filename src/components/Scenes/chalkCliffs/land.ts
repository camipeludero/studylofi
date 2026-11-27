import { bayer, between, hash, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, GRASS, H, HORIZON, W, beach, downs, edge, meadow } from "./layout";

/** Footpath centre on the downs, wandering along the cliff top. */
const pathX = (y: number) => edge(y) + 9 + (y - HORIZON) * 0.4 + 3 * Math.sin(y * 0.15);

/** Chalk face: bright where it faces the sea, vertical striations, shadowed at the foot. */
function chalkAt(x: number, y: number) {
  const k = (x - beach(y)) / (edge(y) - beach(y));
  if (k > 0.94) return GRASS[5];
  if (k < 0.08) return C.chalkDeep;
  // gullies where the cliff dips: shaded toward the grass side
  const dip = 1 - Math.abs(Math.sin(y * 0.11));
  if (dip > 0.75 && k > 0.55) return hash(x, y) < 0.5 ? C.chalkShade : C.chalkDeep;
  // long vertical streaks, denser toward the foot
  const streak = hash(x, Math.floor(y / 9));
  if (streak < 0.06) return C.chalkDeep;
  if (streak < 0.24 + (1 - k) * 0.2) return C.chalkShade;
  return k < 0.3 && bayer(x, y) < 0.3 ? C.chalkShade : C.chalk;
}

/** Grass of the downs: lighter far away, rolling shading, short horizontal strokes. */
function downsAt(x: number, y: number) {
  const t = (y - HORIZON + 14) / 150 + 0.1 * Math.sin(x * 0.04 + y * 0.09) + (hash(Math.floor(x / 3), y) - 0.5) * 0.16;
  // a darker lip right at the cliff edge
  if (x - edge(y) < 2) return GRASS[Math.min(6, 3 + Math.floor(t * 2))]!;
  const p = Math.abs(x - pathX(y));
  if (p < 0.6 + (y - HORIZON) * 0.018) return hash(x, y) < 0.2 ? C.pathShade : C.path;
  return ramp(GRASS, Math.min(0.7, t), x, y);
}

/** Meadow in front: warmer, bigger strokes, darker toward the bottom edge. */
function meadowAt(x: number, y: number) {
  const d = y - meadow(x);
  if (d < 1) return GRASS[1];
  const t = 0.3 + (d / 30) * 0.5 + (hash(Math.floor(x / 4) + (y % 2), y) - 0.5) * 0.3;
  return ramp(GRASS, t, x, y);
}

/** Cliffs, downs, footpath and meadow. */
export function paintLand(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (y >= meadow(x)) return meadowAt(x, y);
    if (y < downs(x)) return null;
    const yy = Math.max(y, HORIZON);
    if (x >= edge(yy)) return downsAt(x, y);
    if (y >= HORIZON && x >= beach(y)) return chalkAt(x, y);
    return null;
  });
  paintBush(ctx);
}

/** Gorse bush on the meadow's edge, bottom left, dotted with yellow flowers. */
function paintBush(ctx: Ctx) {
  const r = rng(431);
  const [cx, base] = [26, Math.round(meadow(26)) + 3];
  for (let y = -12; y <= 0; y++)
    for (let x = -22; x <= 22; x++) {
      const lump = 9 + 3 * Math.sin(x * 0.4) + 2 * Math.sin(x * 0.9 + 1);
      if (-y > lump * (1 - (x / 23) ** 2)) continue;
      const top = -y > lump * (1 - (x / 23) ** 2) - 2;
      px(ctx, cx + x, base + y, top && hash(x, y) < 0.6 ? C.bushLit : C.bush);
    }
  for (let i = 0; i < 26; i++) {
    const x = Math.round(between(r, -18, 18));
    const y = -Math.round(between(r, 1, 9 * (1 - (x / 23) ** 2)));
    px(ctx, cx + x, base + y, C.gorse);
  }
  // a few wildflowers in the meadow
  for (let i = 0; i < 40; i++) {
    const x = Math.round(between(r, 0, W));
    const y = Math.round(between(r, meadow(x) + 3, H - 2));
    px(ctx, x, y, r() < 0.5 ? C.flower : C.gorse);
  }
}

/** Wind running through the meadow: bright grass strokes lit as a wave passes. */
export function createWind(seed = 441) {
  const r = rng(seed);
  const strokes = Array.from({ length: 260 }, () => {
    const x = Math.round(between(r, 0, W));
    return { x, y: Math.round(between(r, meadow(x) + 2, H)) };
  });
  return (ctx: Ctx, t: number) => {
    const s = Math.floor(t * 8) / 8;
    for (const k of strokes) if (Math.sin(k.x * 0.05 - s * 2.2 + k.y * 0.12) > 0.55) px(ctx, k.x, k.y, C.windGrass, 3, 1);
  };
}
