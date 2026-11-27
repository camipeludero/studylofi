import { px, rng, type Ctx, type Rng } from "../pixel";
import { INK, PAPER, lit } from "./layout";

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

type Sign = { x: number; y: number; glyphs: number[]; vertical: boolean; marquee?: number; flicker: number };

/** Hand-placed signs; one scrolls like a ticker. */
export function createSigns(seed = 71) {
  const r = rng(seed);
  const word = (n: number) => Array.from({ length: n }, () => glyph(r));
  const signs: Sign[] = [
    { x: 6, y: 64, glyphs: word(7), vertical: false, marquee: 32, flicker: 0 },
    { x: 222, y: 70, glyphs: word(6), vertical: true, flicker: 0 },
    { x: 92, y: 128, glyphs: word(4), vertical: false, flicker: 0 },
    { x: 158, y: 130, glyphs: word(3), vertical: false, flicker: 0 },
    { x: 26, y: 100, glyphs: word(3), vertical: true, flicker: 0 },
  ];
  return (ctx: Ctx, t: number, dt: number) => {
    for (const s of signs) {
      if (s.flicker > 0) s.flicker -= dt;
      else if (r() < dt * 0.15) s.flicker = 0.05 + r() * 0.25;
      drawSign(ctx, s, t, s.flicker <= 0 || Math.floor(t * 20) % 3 === 0);
    }
  };
}

/**
 * Lit: paper panel, ink glyphs, light spilling as a checker ring then sparse dots.
 * Off: just the ink panel with a paper outline and paper glyphs, like a dead tube.
 */
function drawSign(ctx: Ctx, s: Sign, t: number, on: boolean) {
  const n = s.marquee ? Math.ceil(s.marquee / 4) : s.glyphs.length;
  const [w, h] = s.vertical ? [7, n * 4 + 3] : [(s.marquee ?? n * 4) + 3, 7];
  if (on)
    for (let j = -4; j < h + 4; j++)
      for (let i = -4; i < w + 4; i++) {
        const d = Math.max(-i, -j, i - w + 1, j - h + 1);
        if (d === 1) px(ctx, s.x + i, s.y + j, INK);
        else if (d > 1 && lit(s.x + i, s.y + j, d === 2 ? 0.5 : d === 3 ? 0.25 : 0.1)) px(ctx, s.x + i, s.y + j, PAPER);
      }
  const [bg, fg] = on ? [PAPER, INK] : [INK, PAPER];
  px(ctx, s.x, s.y, PAPER, w, h);
  px(ctx, s.x + 1, s.y + 1, bg, w - 2, h - 2);
  if (s.marquee) {
    const shift = Math.floor(t * 6);
    for (let i = 0; i < n; i++) drawGlyph(ctx, s.glyphs[(i + Math.floor(shift / 4)) % s.glyphs.length]!, s.x + 2 + i * 4 - (shift % 4), s.y + 2, fg);
    px(ctx, s.x, s.y + 1, PAPER, 1, h - 2);
    px(ctx, s.x + 1, s.y + 1, bg, 1, h - 2);
    px(ctx, s.x + w - 1, s.y + 1, PAPER, 1, h - 2);
    px(ctx, s.x + w - 2, s.y + 1, bg, 1, h - 2);
    return;
  }
  s.glyphs.forEach((g, i) => drawGlyph(ctx, g, s.vertical ? s.x + 2 : s.x + 2 + i * 4, s.vertical ? s.y + 2 + i * 4 : s.y + 2, fg));
}
