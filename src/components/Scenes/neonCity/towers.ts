import { between, pick, px, rng, type Ctx, type Rng } from "../pixel";
import { C, H, NEON } from "./layout";

export type Tower = { x: number; w: number; top: number; body: string; edge: string; lit: readonly string[]; density: number; neon?: string; roof?: "antenna" | "pyramid" | "step" };
type Light = { x: number; y: number; color: string; on: boolean };

/** Window grid: dotted, banded or columned, chosen per tower. */
function windows(r: Rng, t: Tower, out: Light[]) {
  const style = Math.floor(r() * 3);
  const [sx, sy] = style === 0 ? [2, 3] : style === 1 ? [1, 4] : [3, 2];
  for (let y = t.top + 3; y < H - 2; y += sy)
    for (let x = t.x + 2; x < t.x + t.w - 2; x += sx) if (r() < t.density) out.push({ x, y, color: pick(r, t.lit), on: r() < 0.8 });
}

/** Paints a tower and pushes its windows and roof lights. */
function paintTower(ctx: Ctx, r: Rng, t: Tower, lights: Light[], blinkers: Light[]) {
  const { x, w, top } = t;
  px(ctx, x, top, t.body, w, H - top);
  px(ctx, x, top, t.edge, 1, H - top);
  if (t.roof === "step") px(ctx, x + 2, top - 3, t.body, w - 4, 3);
  if (t.roof === "pyramid")
    for (let i = 0; i < w / 2; i++) {
      px(ctx, x + i, top - i, t.body, w - i * 2, 1);
      px(ctx, x + i, top - i, t.neon ?? t.edge);
      px(ctx, x + w - 1 - i, top - i, t.neon ?? t.edge);
    }
  if (t.roof === "antenna") {
    const ax = x + Math.floor(w / 2);
    px(ctx, ax, top - 8, t.body, 1, 8);
    blinkers.push({ x: ax, y: top - 9, color: C.red, on: true });
  }
  if (t.neon && t.roof !== "pyramid") {
    px(ctx, x, top, t.neon, w, 1);
    px(ctx, x, top, t.neon, 1, H - top);
    px(ctx, x + w - 1, top, t.neon, 1, H - top);
  }
  windows(r, t, lights);
}

function row(r: Rng, from: number, to: number, w: [number, number], top: [number, number], base: Omit<Tower, "x" | "w" | "top">) {
  const out: Tower[] = [];
  for (let x = from; x < to; ) {
    const tw = Math.round(between(r, ...w));
    out.push({ ...base, x, w: tw, top: Math.round(between(r, ...top)), roof: r() < 0.3 ? "antenna" : r() < 0.4 ? "step" : undefined });
    x += tw + Math.round(between(r, -2, 2));
  }
  return out;
}

/** Three depth rows of towers plus a few hand-placed landmarks. */
export function cityPlan(seed = 61) {
  const r = rng(seed);
  const far = row(r, -4, 260, [8, 18], [78, 112], { body: C.far, edge: C.cloud, lit: [C.farLit], density: 0.25 });
  const mid = [
    ...row(r, -6, 262, [14, 28], [96, 124], { body: C.mid, edge: C.midEdge, lit: NEON, density: 0.3 }),
    { x: 112, w: 12, top: 92, body: C.mid, edge: C.midEdge, lit: [C.cyan], density: 0.4, neon: C.cyan, roof: "step" },
    { x: 140, w: 22, top: 84, body: C.mid, edge: C.midEdge, lit: [C.pink, C.rose], density: 0.35, neon: C.pink, roof: "pyramid" },
    { x: 190, w: 14, top: 86, body: C.mid, edge: C.midEdge, lit: [C.rose], density: 0.3, roof: "antenna" },
    { x: 54, w: 14, top: 72, body: C.mid, edge: C.midEdge, lit: [C.pink], density: 0.3, neon: C.pink },
  ] satisfies Tower[];
  const near = row(r, 40, 220, [18, 34], [122, 142], { body: C.near, edge: C.nearEdge, lit: [C.cyan, C.gold, C.pink], density: 0.22 });
  return { far, mid, near, r };
}

export type Plan = ReturnType<typeof cityPlan>;

/** Paints a row into its layer; returns lights that can toggle and roof beacons that blink. */
export function paintRow(ctx: Ctx, r: Rng, towers: readonly Tower[]) {
  const lights: Light[] = [];
  const blinkers: Light[] = [];
  for (const t of towers) paintTower(ctx, r, t, lights, blinkers);
  return { lights, blinkers };
}
