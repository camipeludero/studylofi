import { between, px, rng, type Ctx, type Rng } from "../pixel";
import { H, INK, PAPER } from "./layout";

/** far = ink silhouette against the glow; dark = ink with paper outline; light = paper with ink detail. */
export type Style = "far" | "dark" | "light";
export type Tower = { x: number; w: number; top: number; style: Style; density: number; roof?: "antenna" | "pyramid" | "step" | "dome" };
export type Light = { x: number; y: number; color: string; on: boolean };

function body(ctx: Ctx, t: Tower) {
  const { x, w, top, style } = t;
  if (style === "far") {
    px(ctx, x, top, INK, w, H - top);
    px(ctx, x, top, PAPER, w, 1);
    return;
  }
  if (style === "dark") {
    px(ctx, x, top, PAPER, w, H - top);
    px(ctx, x + 1, top + 1, INK, w - 2, H - top - 1);
    return;
  }
  px(ctx, x, top, INK, w, H - top);
  px(ctx, x + 1, top + 1, PAPER, w - 2, H - top - 1);
  // shaded side: vertical hatching
  for (let i = x + w - 4; i < x + w - 1; i += 2) px(ctx, i, top + 1, INK, 1, H - top - 1);
}

function roof(ctx: Ctx, t: Tower, blinkers: Light[]) {
  const { x, w, top } = t;
  const [fill, edge] = t.style === "light" ? [PAPER, INK] : [INK, PAPER];
  if (t.roof === "step") {
    px(ctx, x + 2, top - 3, edge, w - 4, 3);
    px(ctx, x + 3, top - 2, fill, w - 6, 2);
  }
  if (t.roof === "pyramid")
    for (let i = 1; i <= w / 2; i++) {
      px(ctx, x + i - 1, top - i, edge, w - (i - 1) * 2, 1);
      // diagonal stripes on the faces
      for (let k = x + i; k < x + w - i; k++) px(ctx, k, top - i, (k + i) % 3 === 0 ? edge : fill);
    }
  if (t.roof === "dome")
    for (let i = 0; i < w / 2; i++) {
      const half = Math.round(Math.sqrt((w / 2) ** 2 - i * i));
      px(ctx, x + w / 2 - half, top - i, edge, half * 2, 1);
      if (half > 1) px(ctx, x + w / 2 - half + 1, top - i, i % 2 ? fill : edge, half * 2 - 2, 1);
    }
  if (t.roof === "antenna") {
    const ax = x + Math.floor(w / 2);
    px(ctx, ax, top - 9, t.style === "light" ? INK : PAPER, 1, 9);
    px(ctx, ax - 2, top - 4, t.style === "light" ? INK : PAPER, 5, 1);
    blinkers.push({ x: ax, y: top - 11, color: PAPER, on: true });
  }
}

/**
 * Windows in a regular grid. Each tower is either "busy" (nearly every window lit) or "quiet"
 * (a few lit), so the city reads as clean blocks instead of scattered noise.
 */
function windows(r: Rng, t: Tower, out: Light[]) {
  const color = t.style === "light" ? INK : PAPER;
  const [ww, wh, sx, sy] = t.style === "light" ? [2, 2, 4, 4] : t.style === "far" ? [1, 1, 3, 3] : r() < 0.5 ? [1, 1, 2, 3] : [2, 1, 3, 3];
  const busy = r() < t.density * 2;
  const right = t.x + t.w - (t.style === "light" ? 5 : 2);
  for (let y = t.top + 3; y + wh <= H - 2; y += sy)
    for (let x = t.x + 2; x + ww <= right; x += sx) {
      if (r() > (busy ? 0.9 : 0.12)) continue;
      for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) out.push({ x: x + i, y: y + j, color, on: true });
    }
}

function row(r: Rng, from: number, to: number, w: [number, number], top: [number, number], style: Style, density: number, lightShare = 0) {
  const out: Tower[] = [];
  for (let x = from; x < to; ) {
    const tw = Math.round(between(r, ...w));
    const roofs = ["antenna", "step", "dome", undefined, undefined] as const;
    out.push({ x, w: tw, top: Math.round(between(r, ...top)), style: r() < lightShare ? "light" : style, density, roof: roofs[Math.floor(r() * roofs.length)] });
    x += tw + Math.round(between(r, 0, 3));
  }
  return out;
}

/** Three depth rows plus landmarks under the searchlights. */
export function cityPlan(seed = 61) {
  const r = rng(seed);
  const far = row(r, -4, 260, [8, 18], [72, 106], "far", 0.18);
  const mid: Tower[] = [
    ...row(r, -6, 262, [14, 26], [96, 122], "dark", 0.3, 0.3),
    { x: 112, w: 12, top: 92, style: "dark", density: 0.4, roof: "step" },
    { x: 140, w: 22, top: 84, style: "light", density: 0.35, roof: "pyramid" },
    { x: 190, w: 14, top: 86, style: "dark", density: 0.3, roof: "antenna" },
    { x: 54, w: 14, top: 72, style: "light", density: 0.3, roof: "dome" },
  ];
  const near = row(r, 40, 220, [18, 32], [122, 140], "dark", 0.25, 0.25);
  return { far, mid, near, r };
}

/** Paints a row into its layer; returns windows that toggle and roof beacons that blink. */
export function paintRow(ctx: Ctx, r: Rng, towers: readonly Tower[]) {
  const lights: Light[] = [];
  const blinkers: Light[] = [];
  for (const t of towers) {
    body(ctx, t);
    roof(ctx, t, blinkers);
    windows(r, t, lights);
  }
  return { lights, blinkers };
}
