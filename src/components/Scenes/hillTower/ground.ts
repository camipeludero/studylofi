import { bayer, between, hash, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, GRASS, H, TOWER, W, meadow, path } from "./layout";

/** Path half-width at row y and its centre (null above the door). */
function pathAt(y: number) {
  const s = (182 - y) / 66;
  if (s < 0 || s > 1) return null;
  return path(s);
}

/** Dirt path: sunlit middle, worn darker edges, a few pebbles. */
function dirtAt(x: number, y: number) {
  const p = pathAt(y);
  if (!p) return null;
  const off = (x + 0.5 - p.x) / p.half;
  if (Math.abs(off) > 1) return null;
  if (hash(x, y) < 0.03) return C.dirtShade;
  const edge = Math.abs(off);
  // the left edge catches the light, the right edge falls into the grass's shadow
  if (edge > 0.82) return off < 0 ? C.dirtMid : C.dirtShade;
  return ramp([C.dirt, C.dirtMid, C.dirtShade], 0.15 + edge * 0.5 + (y - 116) * 0.004, x, y, 2);
}

/** Meadow: sunlit rim, grass darkening toward the violet shade at the bottom, brush strokes. */
function grassAt(x: number, y: number) {
  const d = y - meadow(x);
  if (d < 1) return GRASS[0];
  if (d < 3 && bayer(x, y) < 0.6) return GRASS[1];
  const stroke = (hash(Math.floor(x / 3), Math.floor(y / 2)) - 0.5) * 0.14;
  // slopes turning away from the sun (upper left) go darker; gentle swells roll across
  const away = (meadow(x + 3) - meadow(x)) * 0.05;
  const swell = 0.1 * Math.sin(x * 0.04 - y * 0.12);
  // the tree's shadow pools on the grass around its roots
  const tree = ((x - 252) / 70) ** 2 + ((y - 172) / 12) ** 2 < 1 ? 0.3 : 0;
  return ramp(GRASS, 0.18 + d * 0.012 + stroke + away + swell + tree, x, y, 3);
}

/** Boulder lit from the upper left. */
function paintRock(ctx: Ctx, cx: number, base: number, rx: number, ry: number) {
  paintPixels(ctx, Math.floor(cx - rx), Math.floor(base - ry * 2), Math.ceil(rx * 2) + 1, Math.ceil(ry * 2) + 1, (x, y) => {
    const u = (x + 0.5 - cx) / rx;
    const v = (y + 0.5 - (base - ry)) / ry;
    if (u * u + v * v > 1 || y > base) return null;
    const l = -u * 0.6 - v * 0.8;
    if (l > 0.55) return C.rock;
    if (l > 0.05) return hash(x, y) < 0.1 ? C.rockShade : C.rockMid;
    return l > -0.45 || bayer(x, y) < 0.5 ? C.rockShade : C.rockDeep;
  });
}

/** Foreground meadow with the path up to the tower, rocks and a fringe of grass blades. */
export function paintGround(ctx: Ctx) {
  paintPixels(ctx, 0, 70, W, H - 70, (x, y) => {
    if (y < meadow(x)) return null;
    if (y >= TOWER.base) {
      const d = dirtAt(x, y);
      if (d) return d;
    }
    return grassAt(x, y);
  });
  paintRock(ctx, 22, 176, 18, 10);
  paintRock(ctx, 44, 178, 9, 6);
  paintRock(ctx, 150, 136, 4, 3);
  paintRock(ctx, 236, 171, 7, 4);
  // grass blades along the meadow rim
  const r = rng(731);
  for (let i = 0; i < 160; i++) {
    const x = Math.round(between(r, 0, W));
    const y = Math.round(meadow(x));
    px(ctx, x, y - 1, r() < 0.5 ? GRASS[0] : GRASS[1], 1, 1 + Math.floor(r() * 2));
  }
}

type Tuft = { x: number; y: number; c: string };

/** Grass tufts and flowers in the foreground that lean as gusts roll across. */
export function createTufts(seed = 741) {
  const r = rng(seed);
  const tufts: Tuft[] = Array.from({ length: 200 }, () => {
    const x = Math.round(between(r, 0, W));
    const y = Math.round(meadow(x) + 4 + (H - meadow(x)) * Math.sqrt(r()));
    return { x, y, c: r() < 0.5 ? GRASS[1] : GRASS[0] };
  }).filter((t) => {
    const p = pathAt(t.y);
    return !p || Math.abs(t.x - p.x) > p.half + 1;
  });
  const flowers = Array.from({ length: 36 }, () => {
    const x = Math.round(between(r, 0, W));
    return { x, y: Math.round(between(r, meadow(x) + 3, H - 1)), c: r() < 0.6 ? C.flower : C.flowerPink };
  }).filter((f) => {
    const p = pathAt(f.y);
    return !p || Math.abs(f.x - p.x) > p.half + 1;
  });
  return (ctx: Ctx, t: number) => {
    const s = Math.floor(t * 6) / 6;
    for (const k of tufts) {
      const gust = Math.sin(k.x * 0.035 - s * 1.6) > 0.45 ? 1 : 0;
      px(ctx, k.x - 1, k.y - 1, k.c);
      px(ctx, k.x + 1, k.y - 1, k.c);
      px(ctx, k.x + gust, k.y - 2, k.c);
    }
    for (const f of flowers) {
      px(ctx, f.x, f.y, f.c);
      px(ctx, f.x, f.y + 1, GRASS[4]);
    }
  };
}
