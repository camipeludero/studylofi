import { bayer, between, layer, paintPixels, px, rng, type Ctx } from "../pixel";
import { C, H, W } from "./layout";

type Swell = { top: (x: number) => number; phase: number; claws: boolean };

/** Foreground swells: a mound in front of the big wave, a wave rising on the right. */
const SWELLS: Swell[] = [
  { top: (x) => H - 8 - 34 * Math.exp(-(((x - 300) / 60) ** 2)) - 26 * Math.max(0, (x - 220) / 100), phase: 1, claws: true },
  { top: (x) => H - 4 - 56 * Math.exp(-(((x - 112) / 62) ** 2)), phase: 0, claws: false },
];

/**
 * Pink-white water with teal stripes that follow the surface and thicken with depth; a foam
 * rim and a dithered pink band right under it.
 */
function paintSwell(ctx: Ctx, s: Swell) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    const d = y - Math.round(s.top(x));
    if (d < 0) return null;
    const b = bayer(x, y);
    if (d < 1) return C.foam;
    if (d < 2) return C.foamShade;
    if (d < 5) return b < 0.5 ? C.pinkFoam : C.foam;
    const v = (d + Math.sin(x * 0.07) * 3) / 5;
    const f = v - Math.floor(v);
    if (d > 10 && f < 0.18) return d > 24 ? C.deep : C.teal;
    if (d > 16 && f < 0.32) return C.aqua;
    return d < 14 ? C.pinkFoam : d < 26 ? C.pink : C.lavender;
  });
  if (!s.claws) return;
  // small claws along the crest, curling left toward the big wave
  const r = rng(261);
  for (let x = 236; x < W; x += Math.round(between(r, 7, 11))) {
    const y = Math.round(s.top(x)) - 2;
    const rad = between(r, 3, 5);
    for (let t = 0; t < Math.PI * 1.6; t += 0.15) {
      const rr = rad * (1 - t / 7);
      const cx = Math.round(x + Math.cos(-Math.PI / 2 - t) * rr);
      const cy = Math.round(y + Math.sin(-Math.PI / 2 - t) * rr);
      px(ctx, cx, cy + 1, C.foamShade);
      px(ctx, cx, cy, C.foam);
    }
  }
}

/** Each swell pre-painted; they bob up and down a pixel, out of step with each other. */
export function createSwells() {
  const layers = SWELLS.map((s) => {
    const { canvas, ctx } = layer(W, H + 4);
    paintSwell(ctx, s);
    // fill below the frame so a bob never shows a gap
    px(ctx, 0, H, C.lavender, W, 4);
    return { canvas, phase: s.phase };
  });
  return (ctx: Ctx, t: number) => {
    for (const l of layers) ctx.drawImage(l.canvas, 0, Math.round(Math.sin(t * 0.9 + l.phase * 2)));
  };
}
