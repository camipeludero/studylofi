import { C } from "./layout";
import { between, leaf, line, pick, px, type Ctx, type Rng } from "../pixel";

const LEAVES = [C.leaf, C.leafDark, C.leaf] as const;

/** Pot sitting on `baseY`, centred on `cx`. */
export function pot(ctx: Ctx, cx: number, baseY: number, w: number, h: number, body: string, shade: string) {
  const x = cx - Math.floor(w / 2);
  px(ctx, x, baseY - h, body, w, h);
  px(ctx, x + w - 2, baseY - h, shade, 2, h);
  px(ctx, x - 1, baseY - h, body, w + 2, 2);
  px(ctx, x - 1, baseY - h + 1, shade, w + 2, 1);
}

/** Round-leaved stems fanning out from a pot. */
export function bushy(ctx: Ctx, r: Rng, cx: number, baseY: number, n: number, height: number, spread = 0.9) {
  for (let i = 0; i < n; i++) {
    const a = between(r, -spread, spread);
    const len = between(r, height * 0.45, height);
    const tx = cx + Math.sin(a) * len;
    const ty = baseY - Math.cos(a) * len;
    line(ctx, cx, baseY, tx, ty, C.stem);
    leaf(ctx, tx, ty, pick(r, LEAVES), C.leafLight, r() < 0.3 ? 2 : 3, a < 0 ? -1 : 1);
  }
}

/** Upright blades (snake plant / succulent). */
export function spiky(ctx: Ctx, r: Rng, cx: number, baseY: number, n: number, height: number) {
  for (let i = 0; i < n; i++) {
    const a = between(r, -0.5, 0.5);
    const len = between(r, height * 0.5, height);
    const color = i % 2 ? C.leafDark : C.leaf;
    line(ctx, cx, baseY, cx + Math.sin(a) * len, baseY - Math.cos(a) * len, color);
    line(ctx, cx + 1, baseY, cx + 1 + Math.sin(a) * len * 0.7, baseY - Math.cos(a) * len * 0.7, color);
  }
}

/** Trailing vine hanging down with small leaves. */
export function vine(ctx: Ctx, r: Rng, x: number, y: number, length: number, color: string = C.leaf) {
  const phase = r() * 6;
  for (let i = 0; i < length; i++) {
    const vx = x + Math.sin(phase + i * 0.18) * 2.5;
    px(ctx, vx, y + i, C.stem);
    if (i % 4 === 2) leaf(ctx, vx + (i % 8 === 2 ? 1 : -2), y + i, color, C.leafLight, 2, i % 8 === 2 ? 1 : -1);
  }
}

/** Fern frond along a quadratic curve, leaflets shrinking toward the tip. */
export function fern(ctx: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, size: number, color: string) {
  const n = 40;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    px(ctx, x, y, color);
    if (i % 3 !== 0 || i < 3) continue;
    const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx);
    const dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy);
    const m = Math.hypot(dx, dy) || 1;
    const len = size * (1 - t * 0.8);
    // leaflets point along the normal, swept a little toward the tip
    for (const s of [1, -1]) line(ctx, x, y, x + (-dy / m) * len * s + (dx / m) * 2, y + (dx / m) * len * s + (dy / m) * 2, color);
  }
}

export function grass(ctx: Ctx, r: Rng, x0: number, x1: number, baseY: number, height: number, color: string) {
  for (let x = x0; x < x1; x += between(r, 1, 3)) {
    const len = between(r, height * 0.4, height);
    line(ctx, x, baseY, x + between(r, -4, 4), baseY - len, color);
  }
}

export function lavender(ctx: Ctx, r: Rng, x0: number, x1: number, baseY: number, height: number) {
  for (let x = x0; x < x1; x += between(r, 3, 6)) {
    const len = between(r, height * 0.6, height);
    const tx = x + between(r, -3, 3);
    line(ctx, x, baseY, tx, baseY - len, C.grass);
    for (let k = 0; k < 7; k++) px(ctx, tx + (k % 2) - 0.5, baseY - len + k * 1.5, k % 3 ? C.lavender : C.lavenderDark);
  }
}

export function books(ctx: Ctx, x: number, baseY: number) {
  const stack: [number, number, string][] = [
    [0, 15, "#6c4a5c"],
    [1, 13, "#c9b78e"],
    [0, 14, "#3f5a72"],
  ];
  stack.forEach(([dx, w, color], i) => {
    px(ctx, x + dx, baseY - (i + 1) * 3, color, w, 3);
    px(ctx, x + dx + 1, baseY - (i + 1) * 3 + 1, "#e8dcc0", w - 2, 1);
  });
}

/** Broad leaf (filled ellipse) on a stem from (x, y), pointing at `angle` (0 = up). */
export function bigLeaf(ctx: Ctx, x: number, y: number, angle: number, len: number, width: number, color: string, light: string) {
  const [ux, uy] = [Math.sin(angle), -Math.cos(angle)];
  const stem = len * 0.6;
  line(ctx, x, y, x + ux * stem, y + uy * stem, C.stem);
  const [cx, cy] = [x + ux * (stem + len / 2), y + uy * (stem + len / 2)];
  const reach = len / 2 + width;
  for (let py = -reach; py <= reach; py++) {
    for (let qx = -reach; qx <= reach; qx++) {
      const along = qx * ux + py * uy;
      const across = qx * -uy + py * ux;
      const e = (along / (len / 2)) ** 2 + (across / width) ** 2;
      if (e > 1) continue;
      px(ctx, cx + qx, cy + py, Math.abs(across) < 0.6 ? light : across > 0 && e > 0.55 ? C.leafDark : color);
    }
  }
}
