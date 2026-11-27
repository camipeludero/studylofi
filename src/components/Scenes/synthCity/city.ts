import { hash, px, type Ctx } from "../pixel";
import { drawFacade, drawRoof, type Box } from "./facade";
import { CAM_H, CELL, F, FAR, FRONT, H, NEAR, SIDE, SPEED, W, sx, sy } from "./layout";

/** A building: one or two stacked boxes (a setback upper part sits back from the street). */
export type Building = { x0: number; x1: number; z0: number; z1: number; h: number; seed: number; density: number; boxes: Box[] };

/**
 * The building on block (ix, iz), the same every time the camera reaches it: low blocks the
 * camera skims over, the odd taller one off to the side, some stepping back as they rise.
 */
export function building(ix: number, iz: number): Building {
  const a = hash(ix, iz);
  const b = hash(ix + 91, iz - 37);
  const c = hash(iz * 7, ix * 13);
  const w = 7 + Math.floor(a * 7);
  const d = 7 + Math.floor(b * 7);
  const x0 = ix * CELL + 1 + Math.floor((CELL - 2 - w) * c);
  const z0 = iz * CELL + 1 + Math.floor((CELL - 2 - d) * a);
  // mostly low blocks under the camera, the odd taller one off the flight line
  const tall = c < 0.03 && Math.abs(ix) > 2;
  const h = tall ? 66 + b * 30 : 8 + a * b * 44 + c * 14;
  const seed = ix * 1000 + iz;
  const density = 0.05 + hash(iz, ix * 3) ** 2 * 0.3;
  const base = { x0, x1: x0 + w, z0, z1: z0 + d, y0: 0, y1: h, seed, density };
  const boxes: Box[] = [base];
  if (h > 24 && hash(seed, 9) < 0.45) {
    // setback: the lower part stops partway; the upper part is narrower and further back
    const cut = Math.round(h * (0.55 + hash(seed, 3) * 0.2));
    boxes[0] = { ...base, y1: cut };
    boxes.push({ x0: x0 + 1.5, x1: x0 + w - 1.5, z0: z0 + 1.5, z1: z0 + d - 1, y0: cut, y1: h, seed: seed + 7, density });
  }
  return { x0, x1: x0 + w, z0, z1: z0 + d, h, seed, density, boxes };
}

/** Haze level 0 (near) .. 8 (far) for a depth. */
const level = (dz: number) => Math.min(FRONT.length - 1, Math.floor((Math.max(0, dz - 10) / FAR) ** 1.3 * FRONT.length * 1.1));

/** Fill between two screen columns with a top and bottom edge interpolated across. */
function quadColumns(ctx: Ctx, xa: number, ta: number, ba: number, xb: number, tb: number, bb: number, color: string) {
  if (xa === xb) return;
  ctx.fillStyle = color;
  const [l, r] = xa < xb ? [xa, xb] : [xb, xa];
  for (let x = Math.max(0, l); x < Math.min(W, r); x++) {
    const k = (x - xa) / (xb - xa);
    const top = Math.round(ta + (tb - ta) * k);
    const bot = Math.min(H, Math.round(ba + (bb - ba) * k));
    if (bot > top) ctx.fillRect(x, top, 1, bot - top);
  }
}

/** Fill between two screen rows with a left and right edge interpolated down. */
function quadRows(ctx: Ctx, ya: number, la: number, ra: number, yb: number, lb: number, rb: number, color: string) {
  if (ya === yb) return;
  ctx.fillStyle = color;
  for (let y = Math.max(0, Math.min(ya, yb)); y < Math.min(H, Math.max(ya, yb)); y++) {
    const k = (y - ya) / (yb - ya);
    const l = Math.max(0, Math.round(la + (lb - la) * k));
    const r = Math.min(W, Math.round(ra + (rb - ra) * k));
    if (r > l) ctx.fillRect(l, y, r - l, 1);
  }
}

/** One box: roof (when below the camera) with its clutter, the side facing the flight line, the front. */
function drawBox(ctx: Ctx, b: Box, camZ: number, rise: number, top: boolean, t: number) {
  const d1 = b.z1 - camZ;
  if (d1 < NEAR) return;
  const d0 = Math.max(NEAR, b.z0 - camZ);
  const y0 = b.y0 * rise;
  const y1 = b.y1 * rise;
  const lv = level(d0);
  const fx0 = sx(b.x0, d0);
  const fx1 = sx(b.x1, d0);
  if (fx1 < 0 || fx0 >= W) return;
  const top0 = sy(y1, d0);
  const bot0 = sy(y0, d0);
  const side = SIDE[lv]!;
  if (y1 < CAM_H) quadRows(ctx, sy(y1, d1), sx(b.x0, d1), sx(b.x1, d1), top0, fx0, fx1, side);
  if (b.x1 < 0) quadColumns(ctx, fx1, top0, bot0, sx(b.x1, d1), sy(y1, d1), sy(y0, d1), side);
  if (b.x0 > 0) quadColumns(ctx, sx(b.x0, d1), sy(y1, d1), sy(y0, d1), fx0, top0, bot0, side);
  px(ctx, fx0, top0, FRONT[lv]!, fx1 - fx0, Math.min(H, bot0) - top0);
  // every roof edge catches a little of the sky's glow; near corners get a lit edge
  px(ctx, fx0, top0, SIDE[Math.min(SIDE.length - 1, lv + (y1 > CAM_H ? 2 : 1))]!, fx1 - fx0, 1);
  if (F / d0 > 2) px(ctx, b.x0 > 0 ? fx0 : fx1 - 1, top0, side, 1, Math.min(H, bot0) - top0);
  const box = { ...b, y0, y1 };
  drawFacade(ctx, box, d0, lv, t);
  if (top && y1 < CAM_H) drawRoof(ctx, box, d0, d1, lv, t);
}

/** Fly forward over the city: draws every block in range from far to near. */
export function drawCity(ctx: Ctx, t: number) {
  const camZ = t * SPEED;
  const first = Math.floor((camZ + NEAR) / CELL);
  const last = Math.floor((camZ + FAR) / CELL);
  for (let iz = last; iz >= first; iz--) {
    const dz = iz * CELL - camZ;
    // only blocks that can land on screen at this depth
    const span = Math.ceil(((W / 2) * Math.max(dz, NEAR)) / F / CELL) + 1;
    for (let k = span; k >= 0; k--)
      for (const ix of [k, -k - 1]) {
        const b = building(ix, iz);
        // buildings rise out of the haze as they come into range instead of popping in
        const rise = Math.min(1, (FAR - Math.max(NEAR, b.z0 - camZ)) / 120);
        b.boxes.forEach((box, i) => drawBox(ctx, box, camZ, rise, i === b.boxes.length - 1, t));
      }
  }
}
