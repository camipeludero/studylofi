import { bayer, line, paintPixels, px, ramp, type Ctx } from "../pixel";
import { C, H, LEDGE, W } from "./layout";

const MUG = { x: 40, w: 10, h: 9 };
const BOTTLE = { x: 206, w: 14, h: 22 };
const BOOKS = 136;
const POT = { x: 104, w: 10, h: 7 };

/** Painted ledge: lit top edge, dithered face darkening downward, plank seams. */
function paintSurface(ctx: Ctx) {
  const face = [C.ledgeLight, C.ledge, C.ledgeDark];
  paintPixels(ctx, 0, LEDGE, W, H - LEDGE, (x, y) => {
    const row = y - LEDGE;
    if (row === 0) return C.ledgeTop;
    if (row < 3) return C.ledgeLight;
    if (row === 3) return C.ledgeDark;
    if (x % 32 === 0) return C.ledgeDark;
    if (x % 32 === 1) return C.ledgeLight;
    return ramp(face, (row - 4) / (H - LEDGE - 4), x, y, 2);
  });
}

/** Little dithered contact shadow to the left of an object on the ledge top. */
function contactShadow(ctx: Ctx, x: number, w: number) {
  for (let i = -3; i < w; i++) if (bayer(x + i, LEDGE + 1) < 0.6) px(ctx, x + i, LEDGE + 1, C.ledgeDark);
  px(ctx, x - 1, LEDGE, C.ledgeDark, w, 1);
}

function mug(ctx: Ctx) {
  const { x, w, h } = MUG;
  const y = LEDGE - h;
  contactShadow(ctx, x, w);
  px(ctx, x, y, C.ink, w, h);
  px(ctx, x + 1, y + 1, C.mug, w - 2, h - 2);
  px(ctx, x + 1, y + 1, C.tea, w - 2, 1);
  px(ctx, x + 1, y + 2, C.mugShade, 2, h - 3);
  px(ctx, x + w - 2, y + 2, C.halo, 1, h - 3);
  // handle on the left
  px(ctx, x - 3, y + 2, C.ink, 3, 1);
  px(ctx, x - 3, y + 2, C.ink, 1, 4);
  px(ctx, x - 3, y + 5, C.ink, 3, 1);
  px(ctx, x - 2, y + 3, C.mugShade, 1, 2);
  // heart print
  px(ctx, x + 4, y + 3, C.heart);
  px(ctx, x + 6, y + 3, C.heart);
  px(ctx, x + 4, y + 4, C.heart, 3, 1);
  px(ctx, x + 5, y + 5, C.heart);
}

function books(ctx: Ctx) {
  const stack = [
    { dx: 0, w: 24, h: 6, cover: C.book1, dark: C.book1Dark },
    { dx: 3, w: 20, h: 5, cover: C.book2, dark: C.book2Dark },
    { dx: 1, w: 22, h: 5, cover: C.book3, dark: C.book3Dark },
  ];
  contactShadow(ctx, BOOKS, 24);
  let y = LEDGE;
  for (const b of stack) {
    y -= b.h;
    const x = BOOKS + b.dx;
    px(ctx, x, y, C.ink, b.w, b.h);
    px(ctx, x + 1, y + 1, b.cover, b.w - 2, b.h - 2);
    px(ctx, x + 1, y + b.h - 2, b.dark, b.w - 2, 1);
    // page block on the right, spine band on the left
    px(ctx, x + b.w - 5, y + 1, C.pages, 4, b.h - 2);
    for (let i = x + b.w - 5; i < x + b.w - 1; i += 2) px(ctx, i, y + 1, C.book2Dark, 1, b.h - 2);
    px(ctx, x + 3, y + 1, b.dark, 1, b.h - 2);
  }
}

function succulent(ctx: Ctx) {
  const { x, w, h } = POT;
  const y = LEDGE - h;
  contactShadow(ctx, x, w);
  px(ctx, x, y, C.ink, w, h);
  px(ctx, x + 1, y + 2, "#d98a72", w - 2, h - 3);
  px(ctx, x + 1, y + 2, "#b86b5c", 2, h - 3);
  px(ctx, x - 1, y, C.ink, w + 2, 3);
  px(ctx, x, y + 1, "#eaa286", w, 1);
  // rosette
  for (const [dx, dy, c] of [[-3, -2, C.leafDark], [3, -2, C.leafDark], [-2, -4, C.leaf], [2, -4, C.leaf], [0, -5, C.leafLight], [-1, -3, C.leafLight], [1, -3, C.leaf]] as const)
    px(ctx, x + w / 2 + dx - 1, y + dy, c, 2, 2);
}

function bottle(ctx: Ctx) {
  const { x, w, h } = BOTTLE;
  const y = LEDGE - h;
  contactShadow(ctx, x, w);
  const neck = 6;
  // glass: outline + checker tint, so the sea shows through
  for (let j = 0; j < h; j++) {
    const inNeck = j < neck;
    const [x0, x1] = inNeck ? [x + 4, x + w - 4] : [x, x + w];
    px(ctx, x0, y + j, C.glassEdge);
    px(ctx, x1 - 1, y + j, C.glassEdge);
    for (let i = x0 + 1; i < x1 - 1; i++) if ((i + j) % 2 === 0) px(ctx, i, y + j, C.glass);
  }
  px(ctx, x + 4, y, C.glassEdge, w - 8, 1);
  px(ctx, x + 1, y + neck, C.glassEdge, 3, 1);
  px(ctx, x + w - 4, y + neck, C.glassEdge, 3, 1);
  px(ctx, x, y + h - 1, C.glassEdge, w, 1);
  // water
  const wy = y + 12;
  px(ctx, x + 1, wy, C.glassLight, w - 2, 1);
  px(ctx, x + 1, wy + 1, C.water, w - 2, h - 14);
  px(ctx, x + 1, wy + 1, C.waterDark, 2, h - 14);
  // highlight
  px(ctx, x + 2, y + neck + 2, C.glassLight, 1, 3);
  px(ctx, x + 5, y + 1, C.glassLight, 1, 3);
}

/** Static ledge and props. */
export function paintLedge(ctx: Ctx) {
  paintSurface(ctx);
  mug(ctx);
  succulent(ctx);
  books(ctx);
  bottle(ctx);
}

/** Two long leaves and a bud on a stem in the bottle, swaying in stepped frames. */
export function drawPlant(ctx: Ctx, t: number) {
  const tq = Math.floor(t * 8) / 8;
  const sway = Math.round(Math.sin(tq * 0.9) * 1.5);
  const bx = BOTTLE.x + BOTTLE.w / 2;
  const by = LEDGE - 4;
  const top = LEDGE - BOTTLE.h - 26;
  for (let y = by; y > top; y--) {
    const k = (by - y) / (by - top);
    px(ctx, bx + Math.round(sway * k * k), y, y > LEDGE - BOTTLE.h + 12 ? C.leafDark : C.leaf);
  }
  const leaf = (k: number, side: 1 | -1, len: number) => {
    const sy = Math.round(by - (by - top) * k);
    const sx = bx + Math.round(sway * k * k);
    const lift = Math.round(Math.sin(tq * 1.2 + k * 5));
    const tip = { x: sx + side * len, y: sy - Math.round(len * 0.45) + lift };
    line(ctx, sx, sy, tip.x, tip.y, C.leaf);
    line(ctx, sx + side, sy - 1, tip.x - side, tip.y - 1, C.leafLight);
    line(ctx, sx + side, sy + 1, tip.x - side * 2, tip.y + 1, C.leafDark);
  };
  leaf(0.55, -1, 11);
  leaf(0.75, 1, 9);
  const tipX = bx + sway;
  px(ctx, tipX - 1, top - 2, C.leafLight, 2, 2);
  px(ctx, tipX - 1, top - 3, C.heart, 2, 1);
}

/** Two wisps of steam: stepped dots curling up, thinning out as they rise. */
export function drawSteam(ctx: Ctx, t: number) {
  const step = Math.floor(t * 8);
  for (let w = 0; w < 2; w++)
    for (let k = 0; k < 7; k++) {
      const age = (step + k * 3 + w * 10) % 21;
      if (age > 14 || (age > 8 && (age + k) % 2)) continue;
      const x = MUG.x + 3 + w * 3 + Math.round(Math.sin(age * 0.45 + w * 2) * 2);
      px(ctx, x, LEDGE - MUG.h - 2 - age, age < 7 ? C.steam : C.starDim);
    }
}

/** Fairy lights on a sagging wire; bulbs pulse through a few stepped brightness frames. */
export function drawFairyLights(ctx: Ctx, t: number) {
  const wireY = (x: number) => Math.round(3 + Math.sin((x / W) * Math.PI) * 16 + Math.sin((x / W) * Math.PI * 3) * 2);
  for (let x = 0; x < W; x++) px(ctx, x, wireY(x), C.wire);
  for (let i = 0, x = 6; x < W; x += 14, i++) {
    const y = wireY(x) + 1;
    px(ctx, x, y, C.wire, 2, 1);
    const level = Math.floor(t * 2 + i * 0.7) % 4;
    const bright = level !== 0;
    px(ctx, x, y + 1, bright ? C.bulbHot : C.bulb, 2, 2);
    if (!bright) continue;
    for (const [dx, dy] of [[-1, 1], [2, 1], [-1, 2], [2, 2], [0, 3], [1, 3]] as const) px(ctx, x + dx, y + dy, C.bulbHalo);
    if (level === 2) for (const [dx, dy] of [[-2, 2], [3, 2], [0, 4], [1, 4]] as const) if (bayer(x + dx, y + dy) < 0.5) px(ctx, x + dx, y + dy, C.bulbHalo);
  }
}
