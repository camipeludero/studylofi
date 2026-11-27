import { hash, px, type Ctx } from "../pixel";
import { C, F, FRONT, H, SIDE, WINDOWS, WINDOWS_FAR, sx, sy } from "./layout";

/** A box in world space: x0..x1 across, z0..z1 deep, from y0 up to y1. */
export type Box = { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; seed: number; density: number };

/** World spacing of window bays and floors. */
const BAY = 2;
const FLOOR = 2.4;

const shade = (colors: readonly string[], lv: number) => colors[Math.max(0, Math.min(colors.length - 1, lv))]!;

/**
 * Front face detail, scaled with distance: floor slabs and columns up close, dark glass in the
 * unlit windows, lit ones in pink, lilac, cyan and peach (a few flicker), dots in the haze.
 */
export function drawFacade(ctx: Ctx, b: Box, dz: number, lv: number, t: number) {
  if (dz > 460) return;
  const scale = F / dz;
  const left = sx(b.x0, dz);
  const right = sx(b.x1, dz);
  const cols = Math.floor((b.x1 - b.x0 - 0.8) / BAY);
  const floors = Math.floor((b.y1 - b.y0 - 1.2) / FLOOR);
  const near = scale > 1.8;
  const ww = Math.max(1, Math.round(1.3 * scale));
  const wh = Math.max(1, Math.round(0.8 * scale));
  const colors = dz > 160 ? WINDOWS_FAR : WINDOWS;
  const flick = Math.floor(t / 3);
  // floor slabs: a faint lighter line under every floor
  if (near) {
    for (let f = 1; f <= floors; f++) {
      const y = sy(b.y0 + f * FLOOR, dz);
      if (y > 0 && y < H) px(ctx, left, y, shade(SIDE, lv + 1), right - left, 1);
    }
    // columns between the window bays, from the roof down
    const top = Math.max(0, sy(b.y1, dz) + 1);
    const bot = Math.min(H, sy(b.y0, dz));
    for (let c = 1; c < cols; c++) px(ctx, sx(b.x0 + 0.3 + c * BAY, dz), top, shade(SIDE, lv), 1, bot - top);
  }
  for (let f = 0; f < floors; f++) {
    const y = sy(b.y0 + 1 + f * FLOOR + 0.8, dz);
    if (y < 0 || y >= H) continue;
    for (let c = 0; c < cols; c++) {
      const v = hash(b.seed * 31 + c, f * 17 + b.seed);
      const lit = v < b.density !== (v > 0.985 && hash(b.seed + c, f + flick) < 0.5);
      const x = sx(b.x0 + 0.75 + c * BAY, dz);
      if (!lit) {
        // unlit glass catches a little sky, only legible up close
        if (scale > 1.2) px(ctx, x, y, shade(SIDE, lv + 1), ww, wh);
        continue;
      }
      if (dz > 220 && (c + f) % 2) continue;
      const color = colors[Math.floor(hash(b.seed, c * 5 + f) * colors.length)]!;
      px(ctx, x, y, color, ww, wh);
      // big windows get a mullion and a darker sill
      if (ww >= 6) px(ctx, x + Math.floor(ww / 2), y, shade(FRONT, lv), 1, wh);
      if (wh >= 4) px(ctx, x, y + wh - 1, shade(WINDOWS_FAR, Math.floor(hash(c, f) * 6)), ww, 1);
    }
  }
}

/** Rooftop clutter on low roofs: a water tank, AC units, and an antenna with a blinking beacon. */
export function drawRoof(ctx: Ctx, b: Box, d0: number, d1: number, lv: number, t: number) {
  const mid = (d0 + d1) / 2;
  if (mid > 260) return;
  const k = hash(b.seed, 5);
  const dark = shade(FRONT, lv);
  const lit = shade(SIDE, lv + 3);
  const box = (x: number, z: number, w: number, h: number) => {
    const l = sx(x, z);
    const r = Math.max(l + 1, sx(x + w, z));
    const top = sy(b.y1 + h, z);
    const bot = sy(b.y1, z);
    px(ctx, l, top, dark, r - l, Math.max(1, bot - top));
    px(ctx, l, top, lit, r - l, 1);
  };
  const span = b.x1 - b.x0;
  // AC units in a row
  for (let i = 0; i < 1 + Math.floor(k * 3); i++) box(b.x0 + 0.6 + i * 1.6, mid + 1, 1, 0.6);
  // water tank on legs
  if (k > 0.45) {
    const x = b.x0 + span * 0.62;
    box(x, mid, 1.6, 2.2);
    const l = sx(x + 0.2, mid);
    const r = sx(x + 1.4, mid);
    const y0 = sy(b.y1 + 0.8, mid);
    const y1 = sy(b.y1, mid);
    px(ctx, l, y0, dark, 1, y1 - y0);
    px(ctx, r, y0, dark, 1, y1 - y0);
  }
  // antenna with a red beacon that blinks
  if (k < 0.3) {
    const x = sx(b.x0 + span * 0.3, mid);
    const top = sy(b.y1 + 5, mid);
    const bot = sy(b.y1, mid);
    px(ctx, x, top, lit, 1, bot - top);
    const on = Math.floor(t * 1.5 + k * 10) % 3 === 0;
    px(ctx, x, top - 1, on ? C.beacon : C.beaconDim, on && mid < 120 ? 2 : 1, 1);
  }
}
