import { bayer, between, hash, paintPixels, px, rng, type Ctx } from "../pixel";
import { C, H, TREE, W } from "./layout";

type Clump = { x: number; y: number; r: number };

/** Leaf clumps, back to front: an oval crown leaning over the meadow, lower clumps in front. */
const CLUMPS: Clump[] = (() => {
  const r = rng(761);
  const out: Clump[] = [];
  for (let i = 0; i < 30; i++) {
    const a = between(r, 0, Math.PI * 2);
    const d = Math.sqrt(r());
    out.push({ x: TREE.cx + Math.cos(a) * d * 56, y: TREE.cy + Math.sin(a) * d * 36, r: between(r, 12, 21) });
  }
  return out.sort((a, b) => a.y - b.y);
})();

/** Ragged edge: leaves poke out of the circle in little 2px clusters. */
const inClump = (c: Clump, x: number, y: number) => {
  const d = Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y);
  return d < c.r - 1 || (d < c.r + 1.5 && hash(x >> 1, y >> 1) < 0.5);
};

/** Shade a canopy pixel by its frontmost clump, lit from the upper left, in leafy 2px cells. */
function leafAt(x: number, y: number) {
  for (let i = CLUMPS.length - 1; i >= 0; i--) {
    const c = CLUMPS[i]!;
    if (!inClump(c, x, y)) continue;
    // whole crown darkens toward its underside, each clump is lit on its upper left
    const crown = -((x - TREE.cx) * 0.5 + (y - TREE.cy) * 0.9) / 40;
    const own = -((x - c.x) * 0.6 + (y - c.y) * 0.8) / c.r;
    const l = crown * 0.8 + own * 0.6 + (hash(x >> 1, (y >> 1) + 50) - 0.5) * 0.3;
    // sheltered under the clump in front of it: deep shade
    const under = CLUMPS.slice(i + 1).some((o) => inClump(o, x, y - 3));
    if (under) return l > 0.5 ? C.leafShade : C.leafDeep;
    if (l > 0.85) return C.leafHi;
    if (l > 0.4) return C.leafLit;
    if (l > -0.15) return C.leaf;
    if (l > -0.6) return C.leafShade;
    return bayer(x, y) < 0.6 ? C.leafDeep : C.leafShade;
  }
  return null;
}

/** Trunk: flared roots, lit left edge, bark streaks. */
function trunkAt(x: number, y: number) {
  const k = (TREE.base - y) / (TREE.base - 60);
  if (k < 0 || k > 1) return null;
  const cx = TREE.x - k * 10 + Math.sin(k * 3) * 3;
  const half = 4 + 6 * (1 - k) ** 4 + (1 - k) * 2;
  const u = (x + 0.5 - cx) / half;
  if (Math.abs(u) > 1) return null;
  if (u < -0.5) return C.trunk;
  if (hash(x, y >> 2) < 0.15) return C.trunkDeep;
  return u < 0.3 ? C.trunkMid : C.trunkDeep;
}

/** The tree, painted once (trunk behind the crown). */
export function paintTree(ctx: Ctx) {
  paintPixels(ctx, 180, 0, W - 180, H, (x, y) => leafAt(x, y) ?? trunkAt(x, y));
}

/** Rustling: a few sunlit leaf tips flicker; and leaves drifting down onto the meadow. */
export function createLeaves(seed = 771) {
  const r = rng(seed);
  const tips = CLUMPS.flatMap((c) => Array.from({ length: 3 }, () => ({ x: Math.round(c.x - c.r * between(r, 0.2, 0.7)), y: Math.round(c.y - c.r * between(r, 0.5, 0.9)), p: r() * 10 })));
  const falling = Array.from({ length: 4 }, () => ({ x: between(r, 200, 300), y0: between(r, 60, 100), speed: between(r, 7, 11), p: r() * 20 }));
  return (ctx: Ctx, t: number) => {
    for (const k of tips) if (Math.floor(t * 2 + k.p) % 6 === 0) px(ctx, k.x + 1, k.y, C.leafHi, 2, 1);
    for (const f of falling) {
      const life = (t * f.speed + f.p * 10) % 130;
      const y = Math.round(f.y0 + life);
      if (y > H) continue;
      const x = Math.round(f.x - life * 0.6 + Math.sin(life * 0.15) * 4);
      const flip = Math.floor(life / 6) % 2;
      px(ctx, x, y, flip ? C.leafLit : C.flag, 2 - flip, 1 + flip);
    }
  };
}
