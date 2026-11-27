import { between, hash, layer, paintPixels, rng, type Ctx } from "../pixel";
import { C, H, W } from "./layout";
import { Mask, finger, paintFoam } from "./mask";

type Swell = { top: (x: number) => number; phase: number; curl: number; seed: number };

/** A wave rising on the right that curls left, and a mound in front of the big wave. */
const SWELLS: Swell[] = [
  { top: (x) => H + 4 - 64 / (1 + Math.exp(-(x - 272) / 18)), phase: 1, curl: -1, seed: 311 },
  { top: (x) => H + 4 - 56 * Math.exp(-(((x - 116) / 56) ** 2)), phase: 0, curl: 0, seed: 312 },
];

/** Water teal near the surface and deep below, with broken stripes following the surface. */
function paintSwell(ctx: Ctx, s: Swell) {
  const body = new Mask();
  const foam = new Mask();
  for (let x = 0; x < W; x++) {
    const t = Math.round(s.top(x));
    for (let y = Math.max(0, t); y < H; y++) {
      body.set(x, y);
      if (y - t < 3) foam.set(x, y);
    }
  }
  if (s.curl) {
    const r = rng(s.seed);
    for (let x = 250; x < W + 4; x += Math.round(between(r, 6, 9))) {
      const r0 = between(r, 1.5, 2.4);
      finger(foam, x, s.top(x) + 1, -Math.PI / 2 + 0.3, Math.round(r0 * 6), r0, -between(r, 0.18, 0.24));
    }
  }
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (!body.has(x, y)) return null;
    const d = y - s.top(x);
    const u = d + Math.sin(x * 0.08 + s.phase) * 2;
    const band = Math.floor(u / 5);
    const line = u - band * 5 < 1 && hash(band + s.seed, Math.floor(x / 11)) > 0.3;
    if (d < 12) return line ? C.aqua : C.teal;
    return line ? C.teal : C.deep;
  });
  paintFoam(ctx, foam, (x, y) => body.has(x, y));
}

/** Each swell pre-painted; they bob a pixel, out of step with each other. */
export function createSwells() {
  const layers = SWELLS.map((s) => {
    const { canvas, ctx } = layer(W, H);
    paintSwell(ctx, s);
    return { canvas, phase: s.phase };
  });
  return (ctx: Ctx, t: number) => {
    for (const l of layers) {
      const bob = Math.round(Math.sin(t * 0.9 + l.phase * 2));
      ctx.drawImage(l.canvas, 0, bob);
      // bobbing up would open a gap on the bottom row: repeat the last row there
      if (bob < 0) ctx.drawImage(l.canvas, 0, H - 1, W, 1, 0, H - 1, W, 1);
    }
  };
}
