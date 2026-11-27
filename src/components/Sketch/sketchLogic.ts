/**
 * Sketch's drawing: a sheet of palette indexes (0 = white paper) that grows to fill the window.
 * Pure functions on the sheet, so tools are testable without a real canvas.
 */
export type Paper = { w: number; h: number; px: Uint8Array };

/** Older drawings were a fixed 256×192 sheet. */
export const LEGACY = { w: 256, h: 192 };
/** The sheet never grows past this (keeps storage and undo small). */
export const MAX = { w: 1280, h: 800 };

/** Original 24-color palette, two rows like a classic paint program. */
export const PALETTE = [
  "#ffffff", "#000000", "#7f7f7f", "#c3c3c3", "#7a3b2e", "#c8754d", "#e2504f", "#f2a7b0",
  "#f2c66d", "#f7e9a0", "#6fa86a", "#c4e6c1", "#2f6f73", "#6fb7c9", "#2e4a8c", "#6c8ebf",
  "#5b3f8c", "#b48ead", "#d9c8ef", "#3a2a1e", "#8d5a44", "#f6c6a8", "#e9a35b", "#4f6e35",
];

export const blank = (w: number, h: number): Paper => ({ w, h, px: new Uint8Array(w * h) });
export const copy = (p: Paper): Paper => ({ ...p, px: p.px.slice() });

/** At least w×h (up to MAX); never shrinks, so nothing drawn is ever lost. Same object if it's big enough. */
export function grow(p: Paper, w: number, h: number): Paper {
  const nw = Math.min(MAX.w, Math.max(p.w, w));
  const nh = Math.min(MAX.h, Math.max(p.h, h));
  if (nw === p.w && nh === p.h) return p;
  const next = blank(nw, nh);
  for (let y = 0; y < p.h; y++) next.px.set(p.px.subarray(y * p.w, (y + 1) * p.w), y * nw);
  return next;
}

const inside = (p: Paper, x: number, y: number) => x >= 0 && y >= 0 && x < p.w && y < p.h;
export const at = (p: Paper, x: number, y: number) => (inside(p, x, y) ? p.px[y * p.w + x]! : 0);

/** Square brush of `size` px centred on (x, y). */
export function stamp(p: Paper, x: number, y: number, size: number, color: number) {
  const r = Math.floor((size - 1) / 2);
  for (let dy = -r; dy < size - r; dy++)
    for (let dx = -r; dx < size - r; dx++) if (inside(p, x + dx, y + dy)) p.px[(y + dy) * p.w + x + dx] = color;
}

/** Bresenham line points from (x0, y0) to (x1, y1), both ends included. */
export function linePoints(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const pts: [number, number][] = [];
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    pts.push([x0, y0]);
    if (x0 === x1 && y0 === y1) return pts;
    const e2 = 2 * err;
    if (e2 >= dy) [err, x0] = [err + dy, x0 + sx];
    if (e2 <= dx) [err, y0] = [err + dx, y0 + sy];
  }
}

export function line(p: Paper, x0: number, y0: number, x1: number, y1: number, size: number, color: number) {
  for (const [x, y] of linePoints(x0, y0, x1, y1)) stamp(p, x, y, size, color);
}

export function rect(p: Paper, x0: number, y0: number, x1: number, y1: number, size: number, color: number) {
  line(p, x0, y0, x1, y0, size, color);
  line(p, x1, y0, x1, y1, size, color);
  line(p, x1, y1, x0, y1, size, color);
  line(p, x0, y1, x0, y0, size, color);
}

/** Ellipse outline inside the box (x0, y0)–(x1, y1). */
export function ellipse(p: Paper, x0: number, y0: number, x1: number, y1: number, size: number, color: number) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const rx = Math.abs(x1 - x0) / 2;
  const ry = Math.abs(y1 - y0) / 2;
  const steps = Math.max(16, Math.ceil((rx + ry) * 4));
  let prev: [number, number] | null = null;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const pt: [number, number] = [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
    if (prev) line(p, prev[0], prev[1], pt[0], pt[1], size, color);
    prev = pt;
  }
}

/** Paint-bucket fill of the same-colored area around (x, y), limited to the visible part (vw×vh). */
export function fill(p: Paper, x: number, y: number, color: number, vw = p.w, vh = p.h) {
  if (!inside(p, x, y) || x >= vw || y >= vh) return;
  const target = p.px[y * p.w + x]!;
  if (target === color) return;
  const stack: [number, number][] = [[x, y]];
  while (stack.length) {
    const [cx, cy] = stack.pop()!;
    if (cx < 0 || cy < 0 || cx >= vw || cy >= vh || p.px[cy * p.w + cx] !== target) continue;
    p.px[cy * p.w + cx] = color;
    stack.push([cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]);
  }
}

/** Storage text: "w×h:" then runs "count.color,…" (a blank sheet is a few characters). */
export function encode(p: Paper): string {
  const runs: string[] = [];
  let i = 0;
  while (i < p.px.length) {
    let j = i;
    while (j < p.px.length && p.px[j] === p.px[i]) j++;
    runs.push(`${j - i}.${p.px[i]}`);
    i = j;
  }
  return `${p.w}x${p.h}:${runs.join(",")}`;
}

export function decode(text: unknown): Paper {
  const empty = blank(LEGACY.w, LEGACY.h);
  if (typeof text !== "string" || !text) return empty;
  const m = /^(\d+)x(\d+):(.*)$/.exec(text);
  const [w, h, body] = m ? [Number(m[1]), Number(m[2]), m[3]!] : [LEGACY.w, LEGACY.h, text];
  if (!(w > 0 && h > 0 && w <= MAX.w && h <= MAX.h)) return empty;
  const p = blank(w, h);
  let i = 0;
  for (const run of body.split(",")) {
    const [n, c] = run.split(".").map(Number);
    if (!Number.isInteger(n) || !Number.isInteger(c) || c! < 0 || c! >= PALETTE.length) return empty;
    p.px.fill(c!, i, Math.min(p.px.length, i + n!));
    i += n!;
  }
  return p;
}
