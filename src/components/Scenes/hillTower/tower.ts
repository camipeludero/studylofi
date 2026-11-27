import { bayer, hash, paintPixels, px, type Ctx } from "../pixel";
import { C, TOWER } from "./layout";

const { x: CX, base: BASE, half: HALF, h: TALL } = TOWER;
const EAVE = BASE - TALL;
const TIP = EAVE - 28;

/** Round stone tower: lit on the left, stone courses, ivy climbing the shaded side. */
function bodyAt(x: number, y: number) {
  const u = (x + 0.5 - CX) / HALF;
  if (Math.abs(u) > 1 || y < EAVE || y > BASE) return null;
  // windows: a tall arched one and a small lit one higher up
  const wx = x - CX;
  if (wx >= -1 && wx <= 0 && y >= EAVE + 8 && y <= EAVE + 14) return y === EAVE + 8 && wx === 0 ? C.stoneMid : C.window;
  if (wx >= 2 && wx <= 3 && y >= EAVE + 22 && y <= EAVE + 25) return y === EAVE + 22 ? C.window : C.windowLit;
  // arched door at the base
  if (Math.abs(wx + 0.5) <= 2.5 && y >= BASE - 7 && !(y === BASE - 7 && Math.abs(wx + 0.5) > 1.5)) return C.window;
  // ivy from the bottom right
  const ivy = (u + 0.2) * 1.4 + (BASE - y) / -26 + hash(x, y >> 1) * 0.6;
  if (ivy > 0.9 && y > EAVE + 10) return hash(x, y) < 0.35 ? C.ivyLit : C.ivy;
  // mortar courses, staggered blocks
  const row = Math.floor((y - EAVE) / 3);
  if ((y - EAVE) % 3 === 2 && u > -0.7) return u > 0.4 ? C.stoneDeep : C.stoneShade;
  if ((x + row * 2) % 5 === 0 && u > -0.4 && (y - EAVE) % 3 !== 2 && hash(x, row) < 0.5) return C.stoneShade;
  if (u < -0.35) return C.stone;
  if (u < 0.35) return u < 0 && bayer(x, y) < 0.5 ? C.stone : C.stoneMid;
  return u < 0.75 || bayer(x, y) < 0.3 ? C.stoneShade : C.stoneDeep;
}

/** Conical tile roof with flared eaves, lit on the left, a shadow line under the eave. */
function roofAt(x: number, y: number) {
  if (y < TIP || y > EAVE + 1) return null;
  const k = (y - TIP) / (EAVE - TIP);
  // concave cone that flares out at the eaves
  const half = 1 + (HALF + 2) * k ** 1.6 + (k > 0.85 ? (k - 0.85) * 18 : 0);
  const u = (x + 0.5 - CX) / half;
  if (Math.abs(u) > 1) return null;
  if (y === EAVE + 1) return C.roofShade;
  if ((y - TIP) % 4 === 3 && k > 0.2) return u < -0.3 ? C.roofMid : C.roofShade;
  if (u < -0.25) return C.roof;
  if (u < 0.35) return bayer(x, y) < 0.5 ? C.roof : C.roofMid;
  return u < 0.7 ? C.roofMid : C.roofShade;
}

/** The tower, painted once. */
export function paintTower(ctx: Ctx) {
  paintPixels(ctx, CX - HALF - 6, TIP, HALF * 2 + 12, BASE - TIP + 1, (x, y) => roofAt(x, y) ?? bodyAt(x, y));
  // shadow the eave casts on the wall
  paintPixels(ctx, CX - HALF, EAVE + 2, HALF * 2, 1, (x, y) => (bayer(x, y) < 0.5 ? C.stoneDeep : null));
  px(ctx, CX, TIP - 7, C.pole, 1, 7);
}

/** Pennant on the roof tip, rippling in whole-pixel steps. */
export function drawFlag(ctx: Ctx, t: number) {
  const f = Math.floor(t * 5);
  for (let i = 1; i <= 7; i++) {
    const wave = Math.round(Math.sin(f * 0.9 - i * 0.8) * (i / 7) * 1.2);
    const h = i < 5 ? 2 : 1;
    px(ctx, CX + i, TIP - 7 + wave + (i > 5 ? 1 : 0), i % 3 === 0 ? C.roof : C.flag, 1, h);
  }
}
