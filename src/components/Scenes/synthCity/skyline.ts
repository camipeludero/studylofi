import { between, hash, layer, px, rng, type Ctx } from "../pixel";
import { FRONT, H, HORIZON, SIDE, SUN_C, TOWER, W, WINDOWS_FAR, sx, sy } from "./layout";

/**
 * The backdrop never moves: tall towers far away, and a ring of mid-rise blocks just beyond the
 * flying city that fills the gap down to the horizon. Only their window lights shuffle.
 */
const NEAR_Z = 780;
const DEPTH = 760;

type Tower = { x: number; dz: number; w: number; h: number; spire: boolean; seed: number };
/** A window light: shown most of the time, switching on and off at its own pace. */
type Light = { x: number; y: number; c: string; p: number; id: number };

/** Which building owns each backdrop pixel, so lights hidden behind a nearer one stay hidden. */
type Owners = Int32Array;
function fill(ctx: Ctx, owners: Owners, id: number, x: number, y: number, w: number, h: number, color: string) {
  px(ctx, x, y, color, w, h);
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) owners.fill(id, j * W + Math.max(0, x), j * W + Math.min(W, x + w));
}

const TOWERS: Tower[] = (() => {
  const r = rng(821);
  return Array.from({ length: 40 }, (_, i) => ({
    x: between(r, -1100, 1100),
    dz: NEAR_Z + between(r, 0, DEPTH),
    w: between(r, 26, 54),
    // tallest toward the middle, so the downtown stands in front of the sun
    h: between(r, 170, 360) * (1.1 - Math.abs(between(r, -1, 1)) * 0.35),
    spire: r() < 0.2,
    seed: i,
  })).sort((a, b) => b.dz - a.dz);
})();

/** Setback tiers [width fraction, height fraction]: a tower narrows as it climbs. */
const TIERS = [
  [[1, 1]],
  [[1, 0.78], [0.7, 1]],
  [[1, 0.6], [0.78, 0.86], [0.5, 1]],
] as const;

/** One tower: setback tiers, lit side toward the centre, a rim on each ledge, an antenna; collects its lights. */
function paintTower(ctx: Ctx, owners: Owners, t: Tower, lights: Light[]) {
  const id = t.seed + 1;
  const { dz, h } = t;
  const cx = sx(t.x + t.w / 2, dz);
  const full = Math.max(2, sx(t.x + t.w, dz) - sx(t.x, dz));
  if (cx + full < 0 || cx - full >= W) return;
  // towers standing in front of the sun are backlit: dark violet silhouettes with a hot rim
  const backlit = Math.abs(cx - SUN_C.x) < SUN_C.r - 4;
  const [front, sideC, rim] = backlit ? [TOWER.sunFront, TOWER.sunSide, TOWER.sunRim] : [TOWER.front, TOWER.side, TOWER.rim];
  const bot = HORIZON + 6;
  const litLeft = t.x + t.w / 2 > 0;
  let below = bot;
  let topY = bot;
  for (const [wf, hf] of TIERS[t.seed % 3]!) {
    const w = Math.max(2, Math.round(full * wf));
    const x0 = cx - Math.floor(w / 2);
    const top = sy(h * hf, dz);
    const side = Math.max(1, Math.round(w * 0.25));
    fill(ctx, owners, id, litLeft ? x0 - side : x0 + w, top + 1, side, below - top - 1, sideC);
    fill(ctx, owners, id, x0, top, w, below - top, front);
    px(ctx, x0, top, rim, w, 1);
    for (let y = top + 2; y < below; y += 2) {
      const v = hash(t.seed * 7, y);
      // backlit towers: faint floor stripes; the rest: scattered window dots
      if (backlit) {
        if (v < 0.25) px(ctx, x0 + 1, y, TOWER.sunStripe, Math.max(1, w - 2), 1);
        continue;
      }
      for (let x = x0 + 1; x < x0 + w - 1; x += 2)
        if (hash(x * 3 + t.seed, y) < 0.26) lights.push({ x, y, c: v < 0.25 ? TOWER.stripeHi : TOWER.dot, p: hash(x, y * 3), id });
    }
    below = top;
    topY = top;
  }
  if (t.spire) px(ctx, cx, topY - Math.round(full * 0.8), rim, 1, Math.round(full * 0.8));
}

/** Mid-rise ring: rows of blocks hazier with distance whose tops ripple just above the horizon. */
function paintMidtown(ctx: Ctx, owners: Owners, lights: Light[]) {
  const r = rng(851);
  let id = 1000;
  for (const [dz, lv] of [
    [740, 8],
    [690, 7],
    [640, 6],
    [600, 5],
  ] as const) {
    const reach = (W / 2 + 20) * (dz / 300);
    for (let x = -reach; x < reach; ) {
      const w = between(r, 9, 26);
      // nearer rows are lower so their tops stagger down toward the flying city
      const h = between(r, 74, 120) - (740 - dz) * 0.18 + (r() < 0.12 ? 30 : 0);
      const x0 = sx(x, dz);
      const x1 = sx(x + w, dz);
      const top = sy(h, dz);
      id++;
      // blocks in front of the sun are backlit like the towers behind them
      const backlit = Math.abs((x0 + x1) / 2 - SUN_C.x) < SUN_C.r - 6;
      // backlit blocks get darker row by row so the rows stay apart in front of the sun
      const sunShade = TOWER.midSun[8 - lv]!;
      fill(ctx, owners, id, x0, top, x1 - x0, HORIZON + 30 - top, backlit ? sunShade : FRONT[lv]!);
      px(ctx, x0, top, backlit ? TOWER.midSunRim : SIDE[lv]!, x1 - x0, 1);
      // a lit edge on the side facing the middle
      px(ctx, (x0 + x1) / 2 < SUN_C.x ? x1 - 1 : x0, top + 1, backlit ? TOWER.midSunRim : SIDE[lv]!, 1, HORIZON + 29 - top);
      for (let y = top + 2; y < HORIZON + 30; y += 2)
        for (let wx = x0 + 1; wx < x1 - 1; wx += 2)
          if (hash(wx * 5 + dz, y) < 0.2) lights.push({ x: wx, y, c: WINDOWS_FAR[Math.floor(hash(wx, y) * WINDOWS_FAR.length)]!, p: hash(y, wx * 7), id });
      x += w + between(r, 0, 3);
    }
  }
}

/** Paint the backdrop once; the drawer copies it and shuffles the lights. */
export function createSkyline() {
  const backdrop = layer(W, H);
  const all: Light[] = [];
  const owners: Owners = new Int32Array(W * H);
  for (const t of TOWERS) paintTower(backdrop.ctx, owners, t, all);
  paintMidtown(backdrop.ctx, owners, all);
  const lights = all.filter((l) => owners[l.y * W + l.x] === l.id);
  return (ctx: Ctx, time: number) => {
    ctx.drawImage(backdrop.canvas, 0, 0);
    for (const l of lights) if (hash(Math.floor(time / 5 + l.p * 5), Math.floor(l.p * 9973)) < 0.8) px(ctx, l.x, l.y, l.c);
  };
}
