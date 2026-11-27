import { glow, line, px, type Ctx } from "../pixel";
import { C, H, LEDGE, W } from "./layout";

const MUG = { x: 46, w: 8, h: 7 };
const VASE = { x: 214, w: 12, h: 18 };

/** Balcony ledge with a mug, a book stack and a glass bottle (static parts). */
export function paintLedge(ctx: Ctx) {
  px(ctx, 0, LEDGE, C.ledge, W, H - LEDGE);
  px(ctx, 0, LEDGE, C.ledgeLight, W, 1);
  // mug
  const my = LEDGE - MUG.h;
  px(ctx, MUG.x, my, "#f3e6ee", MUG.w, MUG.h);
  px(ctx, MUG.x + MUG.w - 2, my, "#d8c4d6", 2, MUG.h);
  px(ctx, MUG.x + MUG.w, my + 2, "#f3e6ee", 2, 1);
  px(ctx, MUG.x + MUG.w + 1, my + 2, "#f3e6ee", 1, 3);
  px(ctx, MUG.x + MUG.w, my + 4, "#f3e6ee", 2, 1);
  px(ctx, MUG.x + 2, my + 2, "#ff8fb2", 3, 2);
  // books
  for (const [i, [dx, w, color]] of ([[0, 20, "#8f6aa6"], [2, 17, "#f2d8c4"], [1, 19, "#d9718f"]] as const).entries()) {
    px(ctx, 150 + dx, LEDGE - (i + 1) * 3, color, w, 3);
    px(ctx, 151 + dx, LEDGE - (i + 1) * 3 + 1, "#fff4ea", w - 3, 1);
  }
  // glass bottle: translucent body, highlight, neck
  const vy = LEDGE - VASE.h;
  ctx.globalAlpha = 0.55;
  px(ctx, VASE.x, vy + 6, C.glass, VASE.w, VASE.h - 6);
  px(ctx, VASE.x + 3, vy, C.glass, VASE.w - 6, 6);
  ctx.globalAlpha = 1;
  px(ctx, VASE.x + 2, vy + 8, "#ffe6f0", 1, 7);
  px(ctx, VASE.x + 2, vy, C.ink, VASE.w - 4, 1);
  px(ctx, VASE.x + 1, vy + 11, "#e46c9c", VASE.w - 2, VASE.h - 12);
}

/** Stem with long leaves in the bottle, swaying gently. */
export function drawPlant(ctx: Ctx, t: number) {
  const base = { x: VASE.x + VASE.w / 2, y: LEDGE - VASE.h + 2 };
  const sway = Math.sin(t * 0.8) * 2;
  const tip = { x: base.x + sway, y: base.y - 30 };
  line(ctx, base.x, base.y, tip.x, tip.y, C.leaf);
  for (const [k, side, len] of [[0.3, -1, 9], [0.5, 1, 11], [0.7, -1, 8], [0.85, 1, 6]] as const) {
    const sx = base.x + (tip.x - base.x) * k;
    const sy = base.y + (tip.y - base.y) * k;
    const s = Math.sin(t * 1.1 + k * 4) * 1.5;
    line(ctx, sx, sy, sx + side * len, sy - len * 0.5 + s, C.leaf);
    line(ctx, sx, sy - 1, sx + side * (len - 2), sy - len * 0.5 + s - 1, C.leafLight);
  }
}

/** Wisps of steam curling up from the mug and fading. */
export function drawSteam(ctx: Ctx, t: number) {
  ctx.fillStyle = "#fff6fa";
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 14; k++) {
      const age = ((t * 0.6 + i / 3) % 1) * 14 + k * 0.6;
      if (age > 14) continue;
      const y = LEDGE - MUG.h - 2 - age;
      const x = MUG.x + 2 + i * 2 + Math.sin(age * 0.5 + i * 2 + t) * 1.5;
      ctx.globalAlpha = 0.45 * (1 - age / 14);
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

/** String of fairy lights sagging across the top, twinkling one by one. */
export function drawFairyLights(ctx: Ctx, t: number) {
  const pts = Array.from({ length: 129 }, (_, i) => {
    const x = i * 2;
    return { x, y: 4 + Math.sin((x / W) * Math.PI) * 18 + Math.sin((x / W) * Math.PI * 3) * 3 };
  });
  ctx.fillStyle = C.ink;
  for (const p of pts) ctx.fillRect(p.x, Math.round(p.y), 2, 1);
  for (let i = 4; i < pts.length; i += 9) {
    const p = pts[i]!;
    const b = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.3);
    ctx.globalCompositeOperation = "lighter";
    glow(ctx, p.x + 0.5, p.y + 2.5, 7, 0.3 * b, "255, 220, 170");
    ctx.globalCompositeOperation = "source-over";
    px(ctx, p.x, Math.round(p.y) + 1, C.bulb, 1, 2);
  }
}
