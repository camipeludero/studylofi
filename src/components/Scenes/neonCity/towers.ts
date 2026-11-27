import { bayer, between, pick, px, rng, type Ctx, type Rng } from "../pixel";
import { C, FAR, H, MID, NEAR, NEON, type NeonName } from "./layout";

type Shades = readonly [string, string, string, string];
export type Tower = { x: number; w: number; top: number; shades: Shades; lit: readonly string[]; density: number; neon?: NeonName; roof?: "antenna" | "pyramid" | "step" };
export type Light = { x: number; y: number; color: string; on: boolean };

/** Pixel with a dithered halo pixel on each side (for neon tubes). */
function tube(ctx: Ctx, x: number, y: number, w: number, h: number, neon: NeonName) {
  const [hot, dim] = NEON[neon];
  for (let j = -1; j <= h; j++)
    for (let i = -1; i <= w; i++) if ((i < 0 || j < 0 || i >= w || j >= h) && bayer(x + i, y + j) < 0.5) px(ctx, x + i, y + j, dim);
  px(ctx, x, y, hot, w, h);
}

/** Body: lit left edge, shaded right side, base dithered into the deep shade. */
function body(ctx: Ctx, t: Tower) {
  const [edge, main, shade, deep] = t.shades;
  const fadeFrom = t.top + (H - t.top) * 0.55;
  for (let y = t.top; y < H; y++)
    for (let x = t.x; x < t.x + t.w; x++) {
      let c: string = x === t.x || y === t.top ? edge : x >= t.x + t.w - 2 ? shade : main;
      if (y > fadeFrom && bayer(x, y) < (y - fadeFrom) / (H - fadeFrom)) c = deep;
      px(ctx, x, y, c);
    }
}

function roof(ctx: Ctx, t: Tower, blinkers: Light[]) {
  const [edge, main] = t.shades;
  if (t.roof === "step") {
    px(ctx, t.x + 2, t.top - 3, main, t.w - 4, 3);
    px(ctx, t.x + 2, t.top - 3, edge, t.w - 4, 1);
  }
  if (t.roof === "pyramid") {
    for (let i = 1; i < t.w / 2; i++) px(ctx, t.x + i, t.top - i, main, t.w - i * 2, 1);
    for (let i = 0; i < t.w / 2; i++) {
      tube(ctx, t.x + i, t.top - i, 1, 1, t.neon ?? "pink");
      tube(ctx, t.x + t.w - 1 - i, t.top - i, 1, 1, t.neon ?? "pink");
    }
  }
  if (t.roof === "antenna") {
    const ax = t.x + Math.floor(t.w / 2);
    px(ctx, ax, t.top - 8, main, 1, 8);
    px(ctx, ax - 1, t.top - 3, main, 3, 1);
    blinkers.push({ x: ax, y: t.top - 9, color: C.red, on: true });
  }
}

/** Window grid: every slot painted dark (unlit), lit ones collected to draw per frame. */
function windows(ctx: Ctx, r: Rng, t: Tower, out: Light[]) {
  const style = Math.floor(r() * 3);
  const [sx, sy, ww] = style === 0 ? [2, 3, 1] : style === 1 ? [3, 3, 2] : [2, 4, 1];
  for (let y = t.top + 3; y < H - 3; y += sy)
    for (let x = t.x + 2; x + ww <= t.x + t.w - 2; x += sx + ww - 1) {
      px(ctx, x, y, C.winOff, ww, 1);
      if (r() < t.density) for (let i = 0; i < ww; i++) out.push({ x: x + i, y, color: pick(r, t.lit), on: r() < 0.8 });
    }
}

function paintTower(ctx: Ctx, r: Rng, t: Tower, lights: Light[], blinkers: Light[]) {
  body(ctx, t);
  roof(ctx, t, blinkers);
  if (t.neon && t.roof !== "pyramid") {
    tube(ctx, t.x, t.top, t.w, 1, t.neon);
    tube(ctx, t.x, t.top, 1, H - t.top, t.neon);
    tube(ctx, t.x + t.w - 1, t.top, 1, H - t.top, t.neon);
  }
  windows(ctx, r, t, lights);
}

function row(r: Rng, from: number, to: number, w: [number, number], top: [number, number], base: Pick<Tower, "shades" | "lit" | "density">) {
  const out: Tower[] = [];
  for (let x = from; x < to; ) {
    const tw = Math.round(between(r, ...w));
    out.push({ ...base, x, w: tw, top: Math.round(between(r, ...top)), roof: r() < 0.3 ? "antenna" : r() < 0.4 ? "step" : undefined });
    x += tw + Math.round(between(r, -2, 2));
  }
  return out;
}

/** Three depth rows of towers plus hand-placed landmarks under the searchlights. */
export function cityPlan(seed = 61) {
  const r = rng(seed);
  const far = row(r, -4, 260, [8, 18], [78, 112], { shades: FAR, lit: [C.winFar], density: 0.25 });
  const mid: Tower[] = [
    ...row(r, -6, 262, [14, 28], [96, 124], { shades: MID, lit: [C.cyan, C.pink, C.gold, C.rose], density: 0.3 }),
    { x: 112, w: 12, top: 92, shades: MID, lit: [C.cyan], density: 0.4, neon: "cyan", roof: "step" },
    { x: 140, w: 22, top: 84, shades: MID, lit: [C.pink, C.rose], density: 0.35, neon: "pink", roof: "pyramid" },
    { x: 190, w: 14, top: 86, shades: MID, lit: [C.rose], density: 0.3, roof: "antenna" },
    { x: 54, w: 14, top: 72, shades: MID, lit: [C.pink], density: 0.3, neon: "pink" },
  ];
  const near = row(r, 40, 220, [18, 34], [122, 142], { shades: NEAR, lit: [C.cyan, C.gold, C.pink], density: 0.22 });
  return { far, mid, near, r };
}

/** Paints a row into its layer; returns lights that can toggle and roof beacons that blink. */
export function paintRow(ctx: Ctx, r: Rng, towers: readonly Tower[]) {
  const lights: Light[] = [];
  const blinkers: Light[] = [];
  for (const t of towers) paintTower(ctx, r, t, lights, blinkers);
  return { lights, blinkers };
}
