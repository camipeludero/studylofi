import { bayer, between, hash, layer, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, GRASS, H, W, X0, across, bottom, hump, meadow, skyline, top } from "./layout";

/**
 * Chalk face: bright where it faces the sun, the far half of each hump in dithered shade,
 * shadowed V gullies at the dips, vertical streaks, darker at the foot.
 */
function chalkAt(x: number, y: number) {
  const k = (y - top(x)) / (bottom(x) - top(x));
  if (k < 0.04) return GRASS[5];
  if (k > 0.94) return C.chalkDeep;
  // V notch at each dip: shadow near the top, fading out going down
  const notch = (0.35 - hump(x)) * 3 - k * 1.6;
  if (notch > 0.4) return C.chalkDeep;
  if (notch > 0) return bayer(x, y) < 0.5 ? C.chalkShade : C.chalk;
  const streak = hash(x, Math.floor(y / 6));
  if (streak < 0.05) return C.chalkDeep;
  // the side of each hump turning away from the sun picks up a few more streaks
  if (streak < 0.17 + (across(x) > 0.7 ? 0.12 : 0) || (k > 0.78 && bayer(x, y) < 0.35)) return C.chalkShade;
  return C.chalk;
}

/** Grass cap on the cliffs: sunlit humps, a little darker in the dips and toward the edge. */
function downsAt(x: number, y: number) {
  if (y - skyline(x) < 1) return GRASS[1];
  const t = 0.12 + (1 - hump(x)) * 0.28 + (y - skyline(x)) * 0.02 + (hash(Math.floor(x / 3), y) - 0.5) * 0.08;
  return ramp(GRASS, t, x, y, 4);
}

/** Headland in front: a lit rim, then grass darkening toward the bottom with soft strokes. */
function meadowAt(x: number, y: number) {
  const d = y - meadow(x);
  if (d < 1) return GRASS[0];
  if (d < 2) return GRASS[1];
  return ramp(GRASS, 0.25 + d * 0.022 + (hash(Math.floor(x / 5), y) - 0.5) * 0.12, x, y, 4);
}

/** Cliffs, downs and the headland in front. */
export function paintLand(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (y >= meadow(x)) return meadowAt(x, y);
    if (x < X0 || y < skyline(x) || y >= bottom(x)) return null;
    return y < top(x) ? downsAt(x, y) : chalkAt(x, y);
  });
  paintBush(ctx, 30, 13);
  paintBush(ctx, 58, 7);
}

/** Gorse bush: a clump of round lumps lit from the top left, dotted with yellow flowers. */
function paintBush(ctx: Ctx, cx: number, size: number) {
  const r = rng(cx);
  const base = Math.round(meadow(cx)) + 2;
  const lumps = Array.from({ length: 5 }, (_, i) => ({ x: cx + (i - 2) * size * 0.45 + between(r, -1, 1), y: base - size * (0.35 + 0.25 * (1 - Math.abs(i - 2) / 2)), r: size * between(r, 0.38, 0.5) }));
  const inside = (x: number, y: number) => y <= base && lumps.some((l) => (x - l.x) ** 2 + (y - l.y) ** 2 < l.r * l.r);
  const bush = layer(W, H);
  paintPixels(bush.ctx, Math.floor(cx - size * 1.6), Math.floor(base - size * 1.2), Math.ceil(size * 3.2), Math.ceil(size * 1.2) + 1, (x, y) => {
    if (!inside(x, y)) return null;
    if (!inside(x - 1, y - 1)) return C.bushLit;
    if (!inside(x - 2, y - 2) && bayer(x, y) < 0.5) return C.bushLit;
    if (!inside(x + 1, y + 1) || y >= base - 1) return C.bush;
    return hash(x, y) < 0.08 ? C.gorse : C.bushMid;
  });
  ctx.drawImage(bush.canvas, 0, 0);
}

type Tuft = { x: number; y: number; lit: boolean };

/** Grass tufts on the headland that lean as gusts of wind roll across. */
export function createTufts(seed = 441) {
  const r = rng(seed);
  const tufts: Tuft[] = Array.from({ length: 220 }, () => {
    const x = Math.round(between(r, 0, W));
    // denser near the bottom (closer to the viewer)
    const y = Math.round(meadow(x) + 2 + (H - meadow(x)) * Math.sqrt(r()));
    return { x, y, lit: r() < 0.5 };
  });
  const flowers = Array.from({ length: 30 }, () => {
    const x = Math.round(between(r, 0, W));
    return { x, y: Math.round(between(r, meadow(x) + 4, H - 1)), c: r() < 0.5 ? C.flower : C.gorse };
  });
  return (ctx: Ctx, t: number) => {
    const s = Math.floor(t * 6) / 6;
    for (const k of tufts) {
      const gust = Math.sin(k.x * 0.04 - s * 1.8) > 0.4 ? 1 : 0;
      const c = k.lit || gust ? C.tuftLit : C.tuft;
      px(ctx, k.x - 1, k.y - 1, c);
      px(ctx, k.x + 1, k.y - 1, c);
      px(ctx, k.x + gust, k.y - 2, c);
    }
    for (const f of flowers) px(ctx, f.x, f.y, f.c);
  };
}
