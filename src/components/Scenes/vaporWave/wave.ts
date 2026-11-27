import { bayer, between, paintPixels, px, rng, type Ctx } from "../pixel";
import { C, H, HOLLOW, LIP_IN, LIP_OUT, OUTER, W } from "./layout";

type Ellipse = { x: number; y: number; rx: number; ry: number };
/** Normalised ellipse radius: < 1 inside. */
const rho = (e: Ellipse, x: number, y: number) => Math.hypot((x - e.x) / e.rx, (y - e.y) / e.ry);

const inBody = (x: number, y: number) => rho(OUTER, x, y) < 1 && rho(HOLLOW, x, y) > 1;
const inHook = (x: number, y: number) => x > 150 && y < 84 && Math.hypot(x - LIP_OUT.x, y - LIP_OUT.y) < LIP_OUT.r && Math.hypot(x - LIP_IN.x, y - LIP_IN.y) > LIP_IN.r;
export const inWave = (x: number, y: number) => inBody(x, y) || inHook(x, y);

/**
 * Big wave body. Bold stripes follow the curling face (contours of the hollow), teal near
 * the face and navy deeper in; the back edge and the hook are foam.
 */
export function paintWave(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (!inWave(x, y)) return null;
    const b = bayer(x, y);
    if (!inBody(x, y)) {
      // the hook: foam, shaded on its inner (underside) edge
      const d = Math.hypot(x - LIP_IN.x, y - LIP_IN.y) - LIP_IN.r;
      return d < 2 ? C.foamShade : d < 3 && b < 0.5 ? C.foamShade : C.foam;
    }
    const r1 = rho(OUTER, x, y);
    const r2 = rho(HOLLOW, x, y);
    const crest = 0.955 - Math.max(0, (90 - y) / 90) * 0.05;
    if (r1 > crest) return r1 > crest + 0.02 ? C.foam : C.foamShade;
    if (r1 > crest - 0.04 && b < 0.5) return C.pinkFoam;
    if (r2 < 1.03) return C.aqua;
    // stripes: fewer and bolder, widths varying along the wave
    const a = Math.atan2(y - HOLLOW.y, x - HOLLOW.x);
    const s = (r2 - 1) * 7 + Math.sin(a * 7) * 0.45;
    const f = s - Math.floor(s);
    const w = 0.16 + 0.1 * Math.sin(Math.floor(s) * 2.3);
    const deep = r2 > 1.45;
    if (f < w) return deep ? C.deep : C.aqua;
    if (f < w + 0.14 && !deep) return C.teal;
    return deep ? C.navy : C.deep;
  });
}

/** A curling foam finger: a spiral winding inward, 2px thick when big, shaded underneath. */
function claw(ctx: Ctx, x: number, y: number, r: number, dir: 1 | -1, start: number) {
  for (let t = 0; t < Math.PI * 2; t += 0.1) {
    const rr = r * (1 - t / 8);
    const cx = Math.round(x + Math.cos(start + dir * t) * rr);
    const cy = Math.round(y + Math.sin(start + dir * t) * rr);
    px(ctx, cx, cy + 1, C.foamShade);
    px(ctx, cx, cy, C.foam, r > 5 && t < 3 ? 2 : 1, 1);
  }
}

/** Points along the crest: the outer ellipse's top, then the hook's outer rim down to its tip. */
function crestEdge() {
  const out: { x: number; y: number; a: number }[] = [];
  for (let a = -Math.PI * 0.66; a < -Math.PI * 0.36; a += 0.055) {
    const x = OUTER.x + Math.cos(a) * OUTER.rx;
    const y = OUTER.y + Math.sin(a) * OUTER.ry;
    out.push({ x, y, a: Math.atan2(Math.sin(a) / OUTER.ry, Math.cos(a) / OUTER.rx) });
  }
  for (let a = -Math.PI * 0.6; a < Math.PI * 0.32; a += 0.2) out.push({ x: LIP_OUT.x + Math.cos(a) * LIP_OUT.r, y: LIP_OUT.y + Math.sin(a) * LIP_OUT.r, a });
  return out;
}

/** Foam claws along the crest and hook, curling forward and down, plus drips off the tip. */
export function paintClaws(ctx: Ctx) {
  const r = rng(241);
  for (const p of crestEdge()) {
    const rad = between(r, 3, 8);
    const [nx, ny] = [Math.cos(p.a), Math.sin(p.a)];
    claw(ctx, p.x + nx * (rad - 1), p.y + ny * (rad - 1), rad, 1, p.a + Math.PI + 0.3);
  }
  // fingers hanging off the hook's tip
  for (let i = 0; i < 5; i++) {
    const x = Math.round(LIP_IN.x + 4 + i * 4 + between(r, -1, 1));
    let y = 40;
    while (y < 100 && !(inWave(x, y) && !inWave(x, y + 1))) y++;
    if (y >= 100) continue;
    const len = Math.round(between(r, 3, 8));
    px(ctx, x, y + 1, C.foam, 1, len);
    px(ctx, x - 1, y + len, C.foam, 2, 2);
    px(ctx, x - 1, y + len + 2, C.foamShade, 2, 1);
  }
}

type Drop = { x: number; y: number; big: boolean };

/** Spray thrown off the lip: dots that fall and drift, respawning near the crest. */
export function createSpray(seed = 251) {
  const r = rng(seed);
  const spawn = (d: Drop) => {
    d.x = between(r, 150, 225);
    d.y = between(r, 20, 80);
    d.big = r() < 0.15;
    return d;
  };
  const drops = Array.from({ length: 40 }, () => spawn({ x: 0, y: 0, big: false }));
  return (ctx: Ctx, dt: number) => {
    for (const d of drops) {
      d.y += dt * 6;
      d.x += dt * 2;
      if (d.y > 110 || inWave(d.x, d.y)) spawn(d);
      const [x, y] = [Math.floor(d.x), Math.floor(d.y)];
      px(ctx, x, y, C.foam, d.big ? 2 : 1, d.big ? 2 : 1);
    }
  };
}
