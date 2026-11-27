import { bayer, hash, paintPixels, ramp, rng, between, type Ctx } from "../pixel";
import { BANDS, C, H, RANGE, RIVER_TOP, VALE, W, peakAt, range, river } from "./layout";

/** Sun from the upper left: a slope that climbs to the right faces the light. */
const facing = (f: (x: number) => number, x: number) => f(x) - f(x + 3);

/**
 * Far range: each peak lit on its left face, shaded on its right, with diagonal ridges running
 * down from the summit, snow caps on the tall ones and haze thickening toward the valley.
 */
function rangeAt(x: number, y: number) {
  const { p, y: top } = peakAt(x);
  const d = y - top;
  const [px0, py] = p;
  const left = x < px0;
  // ridges: lines that fan out from the summit
  const ang = Math.atan2(x - px0, y - py + 4);
  const ridge = hash(Math.floor(ang * 12), Math.floor((y - py) / 5) + p[0]) < 0.3;
  const snowLine = py + (py < 50 ? 18 : py < 60 ? 7 : 0) + 3 * Math.sin(x * 0.9);
  if (y < snowLine) return d < 1 || left || (ridge && bayer(x, y) < 0.5) ? RANGE[3] : RANGE[2];
  if (d < 1) return left ? RANGE[2] : RANGE[1];
  const haze = (y - 82) / 16 > bayer(x, y) + 0.3;
  if (haze) return RANGE[2];
  if (left) return ridge ? RANGE[1] : RANGE[2];
  return ridge ? RANGE[0] : RANGE[1];
}

/** One valley band: a lit grassy rim, body, then a shaded dip down to the band in front. */
function bandAt(i: number, x: number, y: number) {
  const d = y - BANDS[i]!(x);
  const [lit, body, shade] = VALE[i]!;
  if (d < 2 || (d < 4 && facing(BANDS[i]!, x) > 0 && bayer(x, y) < 0.5)) return lit;
  const next = BANDS[i + 1]?.(x) ?? H;
  // fields: big soft patches of lighter and darker grass, split by hedgerows on the near band
  if (i === 2 && d > 4 && hash(Math.floor((x + y * 1.6) / 34), 9) < 0.5) {
    const row = Math.floor(d) % 10;
    // a hedgerow: lit top, shaded underside, bumpy
    if (row === 6 && hash(x >> 1, 3) < 0.7) return C.leafLit;
    if (row === 7) return C.leafShade;
  }
  return (y - BANDS[i]!(x)) / Math.max(4, next - BANDS[i]!(x)) > 0.55 + bayer(x, y) * 0.3 ? shade : body;
}

/** River winding through the valley, reflecting the bright horizon with ripple dashes. */
function riverAt(x: number, y: number) {
  if (y < RIVER_TOP) return null;
  const { cx, half } = river(y);
  const off = Math.abs(x + 0.5 - cx);
  if (off > half + 1) return null;
  if (off > half) return C.bank;
  if (hash(Math.floor((x + y * 2) / 4), y) < 0.12) return C.waterLit;
  return ramp([C.waterLit, C.water, C.waterDeep], 0.3 + (y - RIVER_TOP) / 60, x, y);
}

/** Little round trees dotted along a band's rim. */
function paintCopses(ctx: Ctx, i: number, n: number, size: number) {
  const r = rng(700 + i);
  const [lit, , shade] = VALE[i]!;
  for (let k = 0; k < n; k++) {
    const x0 = Math.round(between(r, 0, W));
    const y0 = Math.round(BANDS[i]!(x0)) + 1;
    const rad = size * between(r, 0.7, 1.2);
    paintPixels(ctx, x0 - 6, y0 - 9, 13, 10, (x, y) => {
      const dx = x + 0.5 - x0;
      const dy = y + 0.5 - (y0 - rad);
      if (dx * dx + dy * dy > rad * rad || y > y0) return null;
      return dx + dy < -rad * 0.4 ? lit : dx + dy > rad * 0.3 ? C.leafDeep : shade;
    });
  }
}

/** Mountains, the three valley bands with the river between them, and copses. */
export function paintValley(ctx: Ctx) {
  paintPixels(ctx, 0, 30, W, 90, (x, y) => (y >= range(x) ? rangeAt(x, y) : null));
  BANDS.forEach((band, i) => {
    paintPixels(ctx, 0, 80, W, H - 80, (x, y) => {
      if (y < band(x)) return null;
      // the river runs on the middle band and shows through the nearer one
      if (i >= 1) {
        const w = riverAt(x, y);
        if (w && (i === 1 || y < BANDS[2](x) + 30)) return w;
      }
      return bandAt(i, x, y);
    });
    paintCopses(ctx, i, [12, 10, 9][i]!, [2, 3, 4][i]!);
  });
}
