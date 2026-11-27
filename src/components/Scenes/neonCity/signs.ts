import { bayer, px, rng, type Ctx, type Rng } from "../pixel";
import { C, NEON, type NeonName } from "./layout";

/** Invented 3x3 glyph (bitmask), never too empty, so signs read as text without being a real script. */
export function glyph(r: Rng) {
  for (;;) {
    const bits = Math.floor(r() * 512);
    let n = 0;
    for (let b = bits; b; b >>= 1) n += b & 1;
    if (n >= 4 && n <= 7) return bits;
  }
}

export function drawGlyph(ctx: Ctx, bits: number, x: number, y: number, color: string) {
  for (let i = 0; i < 9; i++) if (bits & (1 << i)) px(ctx, x + (i % 3), y + Math.floor(i / 3), color);
}

type Sign = { x: number; y: number; glyphs: number[]; neon: NeonName; vertical: boolean; marquee?: number; flicker: number };

/** Hand-placed neon signs; one scrolls like a ticker. */
export function createSigns(seed = 71) {
  const r = rng(seed);
  const word = (n: number) => Array.from({ length: n }, () => glyph(r));
  const signs: Sign[] = [
    { x: 6, y: 64, glyphs: word(7), neon: "cyan", vertical: false, marquee: 32, flicker: 0 },
    { x: 222, y: 70, glyphs: word(6), neon: "pink", vertical: true, flicker: 0 },
    { x: 92, y: 128, glyphs: word(4), neon: "gold", vertical: false, flicker: 0 },
    { x: 158, y: 130, glyphs: word(3), neon: "cyan", vertical: false, flicker: 0 },
    { x: 26, y: 100, glyphs: word(3), neon: "rose", vertical: true, flicker: 0 },
  ];

  return (ctx: Ctx, t: number, dt: number) => {
    for (const s of signs) {
      // rare brief outages, like a failing tube
      if (s.flicker > 0) s.flicker -= dt;
      else if (r() < dt * 0.15) s.flicker = 0.05 + r() * 0.25;
      drawSign(ctx, s, t, s.flicker <= 0 || Math.floor(t * 20) % 3 === 0);
    }
  };
}

/** Panel with a stepped light spill (solid ring + checker ring) when lit. */
function drawSign(ctx: Ctx, s: Sign, t: number, on: boolean) {
  const [hot, dim] = NEON[s.neon];
  const n = s.marquee ? Math.ceil(s.marquee / 4) : s.glyphs.length;
  const [w, h] = s.vertical ? [7, n * 4 + 3] : [(s.marquee ?? n * 4) + 3, 7];
  if (on)
    for (let j = -3; j < h + 3; j++)
      for (let i = -3; i < w + 3; i++) {
        const d = Math.max(-i, -j, i - w + 1, j - h + 1);
        if (d === 1 || (d > 1 && bayer(s.x + i, s.y + j) < (d === 2 ? 0.5 : 0.2))) px(ctx, s.x + i, s.y + j, dim);
      }
  px(ctx, s.x, s.y, C.black, w, h);
  const ink = on ? hot : dim;
  px(ctx, s.x, s.y, ink, w, 1);
  px(ctx, s.x, s.y + h - 1, ink, w, 1);
  if (s.marquee) {
    const shift = Math.floor(t * 6);
    for (let i = 0; i < n; i++) drawGlyph(ctx, s.glyphs[(i + Math.floor(shift / 4)) % s.glyphs.length]!, s.x + 2 + i * 4 - (shift % 4), s.y + 2, ink);
    px(ctx, s.x, s.y + 1, C.black, 2, h - 2);
    px(ctx, s.x + w - 2, s.y + 1, C.black, 2, h - 2);
    return;
  }
  s.glyphs.forEach((g, i) => drawGlyph(ctx, g, s.vertical ? s.x + 2 : s.x + 2 + i * 4, s.vertical ? s.y + 2 + i * 4 : s.y + 2, ink));
}
