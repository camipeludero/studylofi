import { bayer, between, paintPixels, px, rng, type Ctx } from "../pixel";
import { C, H, W } from "./layout";
import { Mask, along, finger, hash, inPolygon, lineLength, nearest, paintFoam, type Pt } from "./mask";

/** Back of the wave: from the bottom left, over the crest, out to the lip's tip. */
const BACK: Pt[] = [
  [-4, 150], [2, 118], [10, 94], [22, 72], [38, 52], [56, 36], [76, 24], [98, 16], [120, 13],
  [142, 15], [160, 21], [175, 30], [186, 41], [193, 52], [195, 61], [192, 69],
];
/** Face: from the tip, back under the lip, then down the hollow to the trough. */
const FACE: Pt[] = [
  [192, 69], [186, 66], [181, 59], [173, 53], [163, 50], [153, 52], [145, 58], [139, 67], [135, 80],
  [133, 95], [133, 110], [136, 124], [141, 136], [150, 148], [162, 160], [176, 172], [188, 184],
];
const OUTLINE: Pt[] = [...BACK, ...FACE.slice(1), [-4, 184]];

let body: Mask | undefined;
/** Filled wave silhouette, built on first use. */
export function waveBody() {
  if (body) return body;
  body = new Mask();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inPolygon(OUTLINE, x + 0.5, y + 0.5)) body.set(x, y);
  return body;
}

/** Crest foam: a band along the back, thickest at the lip, with curling fingers. */
function waveFoam() {
  const foam = new Mask();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!waveBody().has(x, y)) continue;
      const thick = 2 + (y < 60 ? 2 : 0) + Math.max(0, (x - 140) / 7);
      if (nearest(BACK, x, y).d < thick) foam.set(x, y);
    }
  const r = rng(301);
  const grow = (line: readonly Pt[], from: number, to: number, gap: [number, number], size: [number, number]) => {
    for (let s = from; s < to; s += between(r, ...gap)) {
      const p = along(line, s);
      let [nx, ny] = [p.ty, -p.tx];
      if (waveBody().has(Math.round(p.x + nx * 3), Math.round(p.y + ny * 3))) [nx, ny] = [-nx, -ny];
      const r0 = between(r, ...size);
      finger(foam, p.x - nx, p.y - ny, Math.atan2(ny, nx) - 0.3, Math.round(r0 * 6), r0, between(r, 0.16, 0.24));
    }
  };
  const backLen = lineLength(BACK);
  grow(BACK, backLen * 0.4, backLen + 2, [7, 12], [1.6, 3.8]);
  // smaller fingers hanging off the underside of the lip
  grow(FACE, 4, 46, [6, 8], [1.4, 2]);
  return foam;
}

/**
 * Body: navy, lighter toward the face, crossed by broken stripes that run parallel to the
 * face and spread out deeper in; an aqua edge where the face meets the sky.
 */
export function paintWave(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (!waveBody().has(x, y)) return null;
    const f = nearest(FACE, x, y);
    if (f.d < 1.5) return C.aqua;
    // stripes: dense and bright near the face, softer and broken deeper in
    const gap = 4 + f.d * 0.025;
    const u = f.d + Math.sin(f.s * 0.11 + f.d * 0.05) * 1.6;
    const band = Math.floor(u / gap);
    const line = u - band * gap < 1.2 && hash(band, Math.floor(f.s / (10 + f.d * 0.2))) > 0.18;
    if (f.d < 10) return line ? C.aqua : C.deep;
    if (f.d < 26) return line ? C.aqua : bayer(x, y) < (f.d - 10) / 16 ? C.navy : C.deep;
    return line ? C.teal : C.navy;
  });
  paintFoam(ctx, waveFoam(), (x, y) => waveBody().has(x, y));
}

type Drop = { x: number; y: number; big: boolean };

/** Spray thrown off the lip: drops fall and drift, respawning near the crest. */
export function createSpray(seed = 251) {
  const r = rng(seed);
  const spawn = (d: Drop) => {
    d.x = between(r, 176, 236);
    d.y = between(r, 24, 84);
    d.big = r() < 0.15;
    return d;
  };
  const drops = Array.from({ length: 34 }, () => spawn({ x: 0, y: 0, big: false }));
  return (ctx: Ctx, dt: number) => {
    for (const d of drops) {
      d.y += dt * 6;
      d.x += dt * 2;
      if (d.y > 104 || waveBody().has(Math.floor(d.x), Math.floor(d.y))) spawn(d);
      const [x, y] = [Math.floor(d.x), Math.floor(d.y)];
      px(ctx, x, y, C.foam, d.big ? 2 : 1, d.big ? 2 : 1);
    }
  };
}
