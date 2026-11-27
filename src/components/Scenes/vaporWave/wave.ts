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

/** Crest foam thickness at arc position `s` along the back: lumpy, swelling toward the lip. */
const crestThick = (s: number, x: number, y: number) => {
  const crest = Math.max(0, Math.min(1, (70 - y) / 30));
  return 2 + crest * (1.5 + 1.6 * Math.sin(s * 0.21) + 1.1 * Math.sin(s * 0.57 + 1)) + Math.max(0, (x - 140) / 7);
};

/**
 * Crest foam: a lumpy band along the back, thickest at the lip. Claws grow bigger and
 * closer together toward the lip, the big ones sprouting a smaller branch; curled drips
 * hang under the lip.
 */
function waveFoam() {
  const foam = new Mask();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!waveBody().has(x, y)) continue;
      const b = nearest(BACK, x, y);
      if (b.d < crestThick(b.s, x, y)) foam.set(x, y);
    }
  const r = rng(301);
  const outward = (line: readonly Pt[], s: number) => {
    const p = along(line, s);
    let [nx, ny] = [p.ty, -p.tx];
    if (waveBody().has(Math.round(p.x + nx * 3), Math.round(p.y + ny * 3))) [nx, ny] = [-nx, -ny];
    return { ...p, nx, ny };
  };
  const len = lineLength(BACK);
  for (let s = len * 0.36; s < len + 2; ) {
    const k = (s - len * 0.36) / (len * 0.64);
    const r0 = (1.3 + 3 * k ** 1.4) * between(r, 0.75, 1.15);
    if (r() > 0.15) {
      const p = outward(BACK, s);
      const a = Math.atan2(p.ny, p.nx) - 0.35;
      const turn = between(r, 0.15, 0.22);
      finger(foam, p.x - p.nx, p.y - p.ny, a, Math.round(r0 * 6), r0, turn);
      // big claws fork: a smaller finger peeling off behind the main one
      if (r0 > 2.6) finger(foam, p.x - p.nx - p.tx * r0, p.y - p.ny - p.ty * r0, a - 0.5, Math.round(r0 * 4), r0 * 0.55, turn * 1.2);
    }
    s += r0 * 2.4 + between(r, 1, 5);
  }
  // drips under the lip: short fingers pointing down that curl back toward the face
  for (let s = 5; s < 44; s += between(r, 8, 12)) {
    const p = outward(FACE, s);
    const r0 = between(r, 1.4, 2.2);
    finger(foam, p.x - p.nx, p.y - p.ny, Math.atan2(p.ny, p.nx) + 0.3, Math.round(r0 * 5), r0, -between(r, 0.14, 0.2));
  }
  return foam;
}

/**
 * Body: navy, lighter toward the face, crossed by broken stripes that run parallel to the
 * face and spread out deeper in; an aqua edge where the face meets the sky.
 */
export function paintWave(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (!waveBody().has(x, y)) return null;
    // foam lace just under the crest: broken pale lines parallel to the back
    const b = nearest(BACK, x, y);
    const lace = b.d - crestThick(b.s, x, y);
    if (y < 64 && lace > 0 && lace < 10 && Math.floor(lace) % 3 === 1 && hash(Math.floor(b.s / 6), Math.floor(lace / 3)) > 0.55 - lace * 0.02) return lace < 4 ? C.foamShade : C.teal;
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
