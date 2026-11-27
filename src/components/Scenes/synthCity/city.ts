import { hash, px, type Ctx } from "../pixel";
import { CAM_H, CELL, FAR, FRONT, H, NEAR, SIDE, SPEED, W, WINDOWS, WINDOWS_FAR, sx, sy } from "./layout";

export type Building = { x0: number; x1: number; z0: number; z1: number; h: number; seed: number; density: number };

/**
 * The building on block (ix, iz), the same every time the camera reaches it: low blocks the
 * camera skims over, the odd taller one off to the side.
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
  return { x0, x1: x0 + w, z0, z1: z0 + d, h, seed: ix * 1000 + iz, density: 0.05 + hash(iz, ix * 3) ** 2 * 0.3 };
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

/** Lit windows on the front face: a grid of floors, dimmer and sparser into the haze. */
function drawWindows(ctx: Ctx, b: Building, dz: number, t: number) {
  if (dz > 420) return;
  const far = dz > 120;
  const colors = far ? WINDOWS_FAR : WINDOWS;
  // small slits, never chunky: at most 3x2 pixels even right under the camera
  const ww = Math.min(3, Math.max(1, Math.round((1.4 * 150) / dz)));
  const wh = dz < 45 ? 2 : 1;
  const cols = Math.floor((b.x1 - b.x0 - 1) / 2);
  const floors = Math.floor((b.h - 2) / 2.4);
  const flick = Math.floor(t / 3);
  for (let f = 0; f < floors; f++) {
    const y = sy(2 + f * 2.4 + 1.2, dz);
    if (y < 0 || y >= H) continue;
    for (let c = 0; c < cols; c++) {
      const v = hash(b.seed * 31 + c, f * 17 + b.seed);
      // a few windows switch on and off now and then
      const lit = v < b.density !== (v > 0.98 && hash(b.seed + c, f + flick) < 0.5);
      if (!lit || (dz > 200 && (c + f) % 2)) continue;
      const x = sx(b.x0 + 1.2 + c * 2, dz);
      px(ctx, x, y, colors[Math.floor(hash(b.seed, c * 5 + f) * colors.length)]!, ww, wh);
    }
  }
}

/** One building: roof (when below the camera), the side facing the flight line, then the front. */
function drawBuilding(ctx: Ctx, b: Building, camZ: number, t: number) {
  const d1 = b.z1 - camZ;
  if (d1 < NEAR) return;
  const d0 = Math.max(NEAR, b.z0 - camZ);
  // towers rise out of the haze as they come into range instead of popping in
  const rise = Math.min(1, (FAR - d0) / 120);
  const h = b.h * rise;
  const lv = level(d0);
  const fx0 = sx(b.x0, d0);
  const fx1 = sx(b.x1, d0);
  if (fx1 < 0 || fx0 >= W) return;
  const top0 = sy(h, d0);
  const bot0 = sy(0, d0);
  if (h < CAM_H) quadRows(ctx, sy(h, d1), sx(b.x0, d1), sx(b.x1, d1), top0, fx0, fx1, SIDE[lv]!);
  if (b.x1 < 0) quadColumns(ctx, fx1, top0, bot0, sx(b.x1, d1), sy(h, d1), sy(0, d1), SIDE[lv]!);
  if (b.x0 > 0) quadColumns(ctx, sx(b.x0, d1), sy(h, d1), sy(0, d1), fx0, top0, bot0, SIDE[lv]!);
  px(ctx, fx0, top0, FRONT[lv]!, fx1 - fx0, Math.min(H, bot0) - top0);
  // every roof edge catches a little of the sky's glow
  px(ctx, fx0, top0, SIDE[Math.min(SIDE.length - 1, lv + (h > CAM_H ? 2 : 1))]!, fx1 - fx0, 1);
  drawWindows(ctx, { ...b, h }, d0, t);
}

/** Fly forward over the city: draws every block in range from far to near. */
export function drawCity(ctx: Ctx, t: number) {
  const camZ = t * SPEED;
  const first = Math.floor((camZ + NEAR) / CELL);
  const last = Math.floor((camZ + FAR) / CELL);
  for (let iz = last; iz >= first; iz--) {
    const dz = iz * CELL - camZ;
    // only blocks that can land on screen at this depth
    const span = Math.ceil(((W / 2) * Math.max(dz, NEAR)) / 150 / CELL) + 1;
    for (let k = span; k >= 0; k--) {
      drawBuilding(ctx, building(k, iz), camZ, t);
      drawBuilding(ctx, building(-k - 1, iz), camZ, t);
    }
  }
}
