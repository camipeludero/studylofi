import { bayer, paintPixels, type Ctx } from "../pixel";
import { C, H, W } from "./layout";

export type Pt = readonly [number, number];

/** One bit per art pixel. */
export class Mask {
  readonly bits = new Uint8Array(W * H);
  has(x: number, y: number) {
    return x >= 0 && x < W && y >= 0 && y < H && this.bits[y * W + x] === 1;
  }
  set(x: number, y: number) {
    if (x >= 0 && x < W && y >= 0 && y < H) this.bits[y * W + x] = 1;
  }
  disc(cx: number, cy: number, r: number) {
    this.set(Math.round(cx), Math.round(cy));
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.set(x, y);
  }
}

/** Stable 0..1 noise per integer cell. */
export function hash(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function inPolygon(pts: readonly Pt[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]!;
    const [xj, yj] = pts[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Distance to a polyline and the arc-length position of the nearest point on it. */
export function nearest(line: readonly Pt[], x: number, y: number) {
  let best = { d: Infinity, s: 0 };
  let s0 = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i]!;
    const [bx, by] = line[i + 1]!;
    const len = Math.hypot(bx - ax, by - ay);
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (len * len)));
    const d = Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t);
    if (d < best.d) best = { d, s: s0 + t * len };
    s0 += len;
  }
  return best;
}

/** Point and unit tangent at arc length `s` along a polyline. */
export function along(line: readonly Pt[], s: number) {
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i]!;
    const [bx, by] = line[i + 1]!;
    const len = Math.hypot(bx - ax, by - ay);
    if (s <= len || i === line.length - 2) {
      const t = Math.min(1, s / len);
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, tx: (bx - ax) / len, ty: (by - ay) / len };
    }
    s -= len;
  }
  throw new Error("empty polyline");
}

export const lineLength = (line: readonly Pt[]) => line.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - line[i]![0], y - line[i]![1]), 0);

/** A curling foam finger: discs along a path that keeps turning, tapering to a point. */
export function finger(m: Mask, x: number, y: number, angle: number, steps: number, r0: number, turn: number) {
  let [cx, cy, a] = [x, y, angle];
  for (let i = 0; i < steps; i++) {
    const k = i / steps;
    m.disc(cx, cy, r0 * (1 - k) + 0.4 * k);
    cx += Math.cos(a) * 0.8;
    cy += Math.sin(a) * 0.8;
    a += turn * (0.5 + k);
  }
}

/**
 * Foam: white, with a shaded underside and a few speckles; outlined on the outside wherever
 * it meets the sky (anything not foam and not `solid`).
 */
export function paintFoam(ctx: Ctx, foam: Mask, solid: (x: number, y: number) => boolean) {
  paintPixels(ctx, 0, 0, W, H, (x, y) => {
    if (foam.has(x, y)) {
      if (!foam.has(x, y + 1)) return C.foamShade;
      if (!foam.has(x, y + 2) && bayer(x, y) < 0.5) return C.foamShade;
      return hash(x, y) < 0.03 ? C.foamShade : C.foam;
    }
    if (solid(x, y)) return null;
    return foam.has(x - 1, y) || foam.has(x + 1, y) || foam.has(x, y - 1) || foam.has(x, y + 1) ? C.line : null;
  });
}
