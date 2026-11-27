/**
 * Sketch's drawing: a small canvas of palette indexes (0 = white paper), drawn up in pixels.
 * Pure functions on the pixel buffer, so tools are testable without a real canvas.
 */
export const W = 256;
export const H = 192;
export type Pixels = Uint8Array;

/** Original 24-color palette, two rows like a classic paint program. */
export const PALETTE = [
  "#ffffff",
  "#000000",
  "#7f7f7f",
  "#c3c3c3",
  "#7a3b2e",
  "#c8754d",
  "#e2504f",
  "#f2a7b0",
  "#f2c66d",
  "#f7e9a0",
  "#6fa86a",
  "#c4e6c1",
  "#2f6f73",
  "#6fb7c9",
  "#2e4a8c",
  "#6c8ebf",
  "#5b3f8c",
  "#b48ead",
  "#d9c8ef",
  "#3a2a1e",
  "#8d5a44",
  "#f6c6a8",
  "#e9a35b",
  "#4f6e35",
];

export const blank = (): Pixels => new Uint8Array(W * H);

const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;

/** Square brush of `size` px centred on (x, y). */
export function stamp(px: Pixels, x: number, y: number, size: number, color: number) {
  const r = Math.floor((size - 1) / 2);
  for (let dy = -r; dy < size - r; dy++)
    for (let dx = -r; dx < size - r; dx++) if (inside(x + dx, y + dy)) px[(y + dy) * W + x + dx] = color;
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

export function line(px: Pixels, x0: number, y0: number, x1: number, y1: number, size: number, color: number) {
  for (const [x, y] of linePoints(x0, y0, x1, y1)) stamp(px, x, y, size, color);
}

export function rect(px: Pixels, x0: number, y0: number, x1: number, y1: number, size: number, color: number) {
  line(px, x0, y0, x1, y0, size, color);
  line(px, x1, y0, x1, y1, size, color);
  line(px, x1, y1, x0, y1, size, color);
  line(px, x0, y1, x0, y0, size, color);
}

/** Ellipse outline inside the box (x0, y0)–(x1, y1). */
export function ellipse(px: Pixels, x0: number, y0: number, x1: number, y1: number, size: number, color: number) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const rx = Math.abs(x1 - x0) / 2;
  const ry = Math.abs(y1 - y0) / 2;
  const steps = Math.max(16, Math.ceil((rx + ry) * 4));
  let prev: [number, number] | null = null;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const p: [number, number] = [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
    if (prev) line(px, prev[0], prev[1], p[0], p[1], size, color);
    prev = p;
  }
}

/** Paint-bucket fill of the same-colored area around (x, y). */
export function fill(px: Pixels, x: number, y: number, color: number) {
  if (!inside(x, y)) return;
  const target = px[y * W + x]!;
  if (target === color) return;
  const stack = [y * W + x];
  while (stack.length) {
    const i = stack.pop()!;
    if (px[i] !== target) continue;
    px[i] = color;
    const cx = i % W;
    if (cx > 0) stack.push(i - 1);
    if (cx < W - 1) stack.push(i + 1);
    if (i >= W) stack.push(i - W);
    if (i < W * (H - 1)) stack.push(i + W);
  }
}

/** Run-length text for storage: "count.color,count.color…" (a blank page is a few characters). */
export function encode(px: Pixels): string {
  const runs: string[] = [];
  let i = 0;
  while (i < px.length) {
    let j = i;
    while (j < px.length && px[j] === px[i]) j++;
    runs.push(`${j - i}.${px[i]}`);
    i = j;
  }
  return runs.join(",");
}

export function decode(text: unknown): Pixels {
  const px = blank();
  if (typeof text !== "string" || !text) return px;
  let i = 0;
  for (const run of text.split(",")) {
    const [n, c] = run.split(".").map(Number);
    if (!Number.isInteger(n) || !Number.isInteger(c) || c! < 0 || c! >= PALETTE.length) return blank();
    px.fill(c!, i, Math.min(px.length, i + n!));
    i += n!;
  }
  return px;
}
