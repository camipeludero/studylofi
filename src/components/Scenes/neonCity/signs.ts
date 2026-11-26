import { glow, px, rng, type Ctx, type Rng } from "../pixel";
import { C } from "./layout";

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

type Sign = { x: number; y: number; glyphs: number[]; color: string; vertical: boolean; marquee?: number; flicker: number };

/** Hand-placed neon signs; one scrolls like a ticker. */
export function createSigns(seed = 71) {
  const r = rng(seed);
  const word = (n: number) => Array.from({ length: n }, () => glyph(r));
  const signs: Sign[] = [
    { x: 6, y: 64, glyphs: word(7), color: C.cyan, vertical: false, marquee: 32, flicker: 0 },
    { x: 222, y: 70, glyphs: word(6), color: C.pink, vertical: true, flicker: 0 },
    { x: 92, y: 128, glyphs: word(4), color: C.gold, vertical: false, flicker: 0 },
    { x: 158, y: 130, glyphs: word(3), color: C.cyan, vertical: false, flicker: 0 },
    { x: 26, y: 100, glyphs: word(3), color: C.rose, vertical: true, flicker: 0 },
  ];

  return (ctx: Ctx, t: number, dt: number) => {
    for (const s of signs) {
      // rare brief outages, like a failing tube
      if (s.flicker > 0) s.flicker -= dt;
      else if (r() < dt * 0.15) s.flicker = 0.05 + r() * 0.25;
      const on = s.flicker <= 0 || Math.sin(t * 60) > 0.6;
      drawSign(ctx, s, t, on);
    }
  };
}

function drawSign(ctx: Ctx, s: Sign, t: number, on: boolean) {
  const n = s.marquee ? Math.ceil(s.marquee / 4) : s.glyphs.length;
  const [w, h] = s.vertical ? [7, n * 4 + 3] : [(s.marquee ?? n * 4) + 3, 7];
  px(ctx, s.x, s.y, C.black, w, h);
  if (!on) return;
  ctx.globalCompositeOperation = "lighter";
  const rgb = s.color === C.cyan ? "111, 224, 238" : s.color === C.gold ? "255, 216, 138" : "255, 110, 199";
  glow(ctx, s.x + w / 2, s.y + h / 2, Math.max(w, h) * 0.9, 0.3, rgb);
  ctx.globalCompositeOperation = "source-over";
  px(ctx, s.x, s.y, s.color, w, 1);
  px(ctx, s.x, s.y + h - 1, s.color, w, 1);
  if (s.marquee) {
    const shift = Math.floor(t * 6);
    for (let i = 0; i < n; i++) drawGlyph(ctx, s.glyphs[(i + Math.floor(shift / 4)) % s.glyphs.length]!, s.x + 2 + i * 4 - (shift % 4), s.y + 2, s.color);
    px(ctx, s.x, s.y + 1, C.black, 2, h - 2);
    px(ctx, s.x + w - 2, s.y + 1, C.black, 2, h - 2);
    return;
  }
  s.glyphs.forEach((g, i) => drawGlyph(ctx, g, s.vertical ? s.x + 2 : s.x + 2 + i * 4, s.vertical ? s.y + 2 + i * 4 : s.y + 2, s.color));
}
