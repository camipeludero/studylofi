import { between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, H, HORIZON, SEA, SUN, W } from "./layout";

const seaT = (x: number, y: number) => (y - HORIZON) / (H - HORIZON) - 0.18 * Math.max(0, 1 - Math.abs(x - SUN.x) / 70);
const hash = (a: number, b: number) => {
  const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return h - Math.floor(h);
};

/** Dithered sea bands, a bright horizon line, a far pier and a headland with a lighthouse. */
export function paintSea(ctx: Ctx) {
  paintPixels(ctx, 0, HORIZON, W, H - HORIZON, (x, y) => (y === HORIZON ? (Math.abs(x - SUN.x) < 30 ? C.glint : SEA[0]) : ramp(SEA, seaT(x, y), x, y, 5)));
  // pier: deck, railing, pilings, lamp post
  const deck = HORIZON - 4;
  px(ctx, 4, deck, C.far, 82, 1);
  px(ctx, 4, deck + 1, C.farDark, 82, 1);
  px(ctx, 4, deck - 3, C.far, 80, 1);
  for (let x = 4; x < 84; x += 3) px(ctx, x, deck - 2, C.far, 1, 2);
  for (let x = 6; x < 86; x += 7) px(ctx, x, deck + 2, C.farDark, 1, 3);
  px(ctx, 82, deck - 10, C.farDark, 1, 7);
  px(ctx, 81, deck - 11, C.farDark, 3, 1);
  // headland on the right
  for (let x = 200; x < W; x++) {
    const h = Math.round(2 + (x - 200) * 0.11 + Math.sin(x * 0.3) * 0.8);
    px(ctx, x, HORIZON - h, C.far, 1, h);
    px(ctx, x, HORIZON - h, C.farDark, 1, 1);
  }
  px(ctx, 238, HORIZON - 17, C.halo, 3, 10);
  for (const y of [HORIZON - 15, HORIZON - 11]) px(ctx, 238, y, C.far, 3, 2);
  px(ctx, 237, HORIZON - 18, C.farDark, 5, 1);
}

type Wave = { y: number; x: number; len: number; speed: number; dark: string; light: string };

/** Perspective wave dashes, the sun's glitter path, a blinking lighthouse. */
export function createSea(seed = 161) {
  const r = rng(seed);
  const waves: Wave[] = [];
  for (let y = HORIZON + 2, gap = 2; y < H; y += gap, gap = Math.min(6, gap + 0.6)) {
    const row = Math.round(y);
    const t = (row - HORIZON) / (H - HORIZON);
    for (let x = between(r, 0, 10); x < W; x += between(r, 18, 44)) {
      waves.push({
        y: row,
        x,
        len: Math.round(between(r, 2, 4 + t * 10)),
        speed: 0.5 + t * 3,
        dark: SEA[Math.min(SEA.length - 1, Math.round(t * (SEA.length - 1)) + 2)]!,
        light: SEA[Math.max(0, Math.round(t * (SEA.length - 1)) - 1)]!,
      });
    }
  }
  return (ctx: Ctx, t: number) => {
    for (const w of waves) {
      const x = (Math.floor(w.x + t * w.speed) % (W + 20)) - 10;
      px(ctx, x, w.y, w.dark, w.len, 1);
      if (w.len > 4) px(ctx, x + 1, w.y - 1, w.light, w.len - 3, 1);
    }
    // glitter path: dashes re-rolled 6 times a second
    const step = Math.floor(t * 6);
    for (let y = HORIZON + 1; y < H; y++) {
      const k = (y - HORIZON) / (H - HORIZON);
      const n = hash(y, step);
      if (n < 0.3) continue;
      const w = Math.round((3 + k * 14) * n);
      const off = Math.round((hash(y + 99, step) - 0.5) * (2 + k * 8));
      px(ctx, SUN.x - Math.floor(w / 2) + off, y, k < 0.45 ? C.glint : C.glintDim, w, 1);
    }
    // lighthouse lamp blinks
    if (Math.floor(t * 1.5) % 3 === 0) {
      px(ctx, 238, HORIZON - 20, C.bulbHot, 3, 2);
      px(ctx, 236, HORIZON - 20, C.bulb, 1, 2);
      px(ctx, 242, HORIZON - 20, C.bulb, 1, 2);
    }
  };
}

/** A far sailboat creeping along the horizon, sail lit on the sun side. */
export function drawBoat(ctx: Ctx, t: number) {
  const x = Math.floor((t * 1.5) % (W + 40)) - 20;
  const y = HORIZON + 3;
  px(ctx, x - 4, y, C.ink, 9, 1);
  px(ctx, x - 3, y + 1, C.farDark, 7, 1);
  px(ctx, x, y - 9, C.ink, 1, 9);
  for (let i = 0; i < 7; i++) {
    const w = Math.ceil(i * 0.6) + 1;
    px(ctx, x + 1, y - 8 + i, C.glintDim, w, 1);
    px(ctx, x + w, y - 8 + i, C.glint, 1, 1);
    px(ctx, x - Math.ceil(i * 0.4), y - 6 + Math.min(i, 5), C.far, Math.ceil(i * 0.4), 1);
  }
}

/** A loose V of gulls crossing every so often; two-frame flaps. */
export function createGulls(seed = 171) {
  const r = rng(seed);
  const flock = Array.from({ length: 7 }, (_, i) => ({ dx: i * 7 + Math.round(between(r, -1, 1)), dy: Math.ceil(i / 2) * 3, p: r() * 6 }));
  return (ctx: Ctx, t: number) => {
    const p = (t % 40) / 22;
    if (p > 1) return;
    const [lx, ly] = [W + 50 - p * (W + 110), 66 - p * 20];
    for (const g of flock) {
      const x = Math.round(lx + g.dx);
      const y = Math.round(ly + g.dy + Math.sin(t + g.p));
      const up = Math.floor(t * 6 + g.p) % 2 === 0;
      px(ctx, x, y, C.ink);
      px(ctx, x - 2, y - (up ? 1 : 0), C.ink, 2, 1);
      px(ctx, x + 1, y - (up ? 1 : 0), C.ink, 2, 1);
      if (!up) {
        px(ctx, x - 3, y + 1, C.ink);
        px(ctx, x + 3, y + 1, C.ink);
      }
    }
  };
}
